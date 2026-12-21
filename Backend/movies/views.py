import hashlib
import json
import re
from datetime import date, timedelta

import requests
from django.conf import settings
from django.core.cache import cache
from django.http import JsonResponse
from django.views.decorators.http import require_GET


class MovieServiceError(Exception):
    def __init__(self, message, status=502):
        self.message = message
        self.status = status


def _tmdb(path, params=None):
    if not settings.TMDB_ACCESS_TOKEN:
        raise MovieServiceError(
            "Movie data is not configured yet. Add TMDB_ACCESS_TOKEN to Backend/.env.",
            503,
        )

    query = dict(params or {})
    cache_key = "movezen:tmdb:" + hashlib.sha256(
        (path + "?" + json.dumps(query, sort_keys=True)).encode("utf-8")
    ).hexdigest()
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

    try:
        response = requests.get(
            settings.TMDB_API_BASE + path,
            params=query,
            headers={
                "Authorization": "Bearer " + settings.TMDB_ACCESS_TOKEN,
                "Accept": "application/json",
            },
            timeout=(3.05, 8),
        )
    except requests.RequestException as error:
        raise MovieServiceError("TMDB could not be reached. Please try again shortly.", 503) from error

    if response.status_code == 404:
        raise MovieServiceError("That movie could not be found.", 404)
    if response.status_code in (401, 403):
        raise MovieServiceError("TMDB rejected the server credentials. Check TMDB_ACCESS_TOKEN.", 503)
    if response.status_code == 429:
        raise MovieServiceError("The movie service is busy. Please try again in a moment.", 503)
    if not response.ok:
        raise MovieServiceError("The movie service returned an error. Please try again.", 502)

    try:
        payload = response.json()
    except ValueError as error:
        raise MovieServiceError("The movie service returned an unreadable response.", 502) from error
    cache.set(cache_key, payload, timeout=300)
    return payload


def _with_genres(payload):
    try:
        genre_list = _tmdb("/genre/movie/list", {"language": "en-US"}).get("genres", [])
        names = {genre["id"]: genre["name"] for genre in genre_list}
        payload["results"] = [
            {**movie, "genre_names": [names[item] for item in movie.get("genre_ids", []) if item in names]}
            for movie in payload.get("results", [])
        ]
    except MovieServiceError:
        # Movie cards can still render if the optional genre lookup is unavailable.
        pass
    return payload


def _response(operation):
    try:
        payload = operation()
        return JsonResponse(payload, safe=isinstance(payload, dict))
    except MovieServiceError as error:
        return JsonResponse({"detail": error.message}, status=error.status)


def _page(request):
    value = request.GET.get("page", "1")
    if not value.isdigit() or not 1 <= int(value) <= 500:
        raise MovieServiceError("Page must be a number from 1 to 500.", 400)
    return int(value)


CATALOG_PAGE_SIZE = 30
TMDB_PAGE_SIZE = 20
TMDB_MAX_PAGE = 500


def _catalog_page(request, path, params=None, genre_type="movie"):
    """Return 30 catalog items while respecting TMDB's 20-item, 500-page API."""
    value = request.GET.get("page", "1")
    max_catalog_page = (TMDB_PAGE_SIZE * TMDB_MAX_PAGE + CATALOG_PAGE_SIZE - 1) // CATALOG_PAGE_SIZE
    if not value.isdigit() or not 1 <= int(value) <= max_catalog_page:
        raise MovieServiceError(f"Page must be a number from 1 to {max_catalog_page}.", 400)

    page = int(value)
    offset = (page - 1) * CATALOG_PAGE_SIZE
    upstream_page = offset // TMDB_PAGE_SIZE + 1
    skip = offset % TMDB_PAGE_SIZE
    base_params = dict(params or {})
    first = _tmdb(path, {**base_params, "page": upstream_page})
    results = list(first.get("results", []))[skip:skip + CATALOG_PAGE_SIZE]
    upstream_total_pages = min(int(first.get("total_pages", TMDB_MAX_PAGE) or 0), TMDB_MAX_PAGE)
    upstream_total_results = int(first.get("total_results", upstream_total_pages * TMDB_PAGE_SIZE) or 0)
    accessible_results = min(upstream_total_results, upstream_total_pages * TMDB_PAGE_SIZE)

    next_upstream_page = upstream_page + 1
    while len(results) < CATALOG_PAGE_SIZE and next_upstream_page <= upstream_total_pages:
        next_payload = _tmdb(path, {**base_params, "page": next_upstream_page})
        needed = CATALOG_PAGE_SIZE - len(results)
        results.extend(next_payload.get("results", [])[:needed])
        next_upstream_page += 1

    response = {
        "page": page,
        "results": results,
        "total_pages": max(1, (accessible_results + CATALOG_PAGE_SIZE - 1) // CATALOG_PAGE_SIZE),
        "total_results": accessible_results,
    }
    if genre_type == "movie":
        return _with_genres(response)
    return _with_tv_genres(response)


@require_GET
def trending(request):
    return _response(lambda: _with_genres(_tmdb("/trending/movie/week", {"language": "en-US", "page": _page(request)})))


@require_GET
def popular(request):
    return _response(lambda: _with_genres(_tmdb("/movie/popular", {"language": "en-US", "page": _page(request)})))


@require_GET
def top_rated(request):
    return _response(lambda: _with_genres(_tmdb("/movie/top_rated", {"language": "en-US", "page": _page(request)})))


@require_GET
def upcoming(request):
    return _response(lambda: _with_genres(_tmdb("/movie/upcoming", {"language": "en-US", "page": _page(request)})))


@require_GET
def now_playing(request):
    return _response(lambda: _with_genres(_tmdb("/movie/now_playing", {"language": "en-US", "page": _page(request)})))


@require_GET
def search(request):
    query = request.GET.get("query", "").strip()
    if not 2 <= len(query) <= 100:
        return JsonResponse({"detail": "Enter a movie title between 2 and 100 characters."}, status=400)
    language = request.GET.get("language", "en-US")
    if not re.fullmatch(r"[a-z]{2}(?:-[A-Z]{2})?", language):
        return JsonResponse({"detail": "Choose a valid language code."}, status=400)
    return _response(lambda: _catalog_page(request, "/search/movie", {
        "query": query,
        "include_adult": "false",
        "language": language,
    }))


@require_GET
def people_search(request):
    query = request.GET.get("query", "").strip()
    if len(query) < 2:
        return JsonResponse({"page": 1, "results": [], "total_pages": 0, "total_results": 0})
    if len(query) > 80:
        return JsonResponse({"detail": "Filmmaker search must be 80 characters or fewer."}, status=400)
    return _response(lambda: _tmdb("/search/person", {
        "query": query,
        "include_adult": "false",
        "page": 1,
    }))


@require_GET
def discover(request):
    params = {"language": "en-US", "include_adult": "false"}
    sort_by = request.GET.get("sort_by", "popularity.desc")
    if sort_by not in {
        "popularity.asc",
        "popularity.desc",
        "revenue.desc",
        "primary_release_date.asc",
        "primary_release_date.desc",
        "original_title.asc",
        "original_title.desc",
        "vote_average.asc",
        "vote_average.desc",
        "vote_count.asc",
        "vote_count.desc",
    }:
        return JsonResponse({"detail": "Choose a supported movie sort order."}, status=400)
    params["sort_by"] = sort_by
    if sort_by == "vote_average.desc":
        params["vote_count.gte"] = 200

    genre_ids = request.GET.get("with_genres", "")
    if genre_ids:
        if not re.fullmatch(r"\d{1,4}(?:[|,]\d{1,4})*", genre_ids):
            return JsonResponse({"detail": "Genre filters must contain numeric genre IDs."}, status=400)
        params["with_genres"] = genre_ids

    year = request.GET.get("year", "")
    if year:
        if not re.fullmatch(r"(?:18|19|20|21)\d{2}", year):
            return JsonResponse({"detail": "Enter a valid four-digit release year."}, status=400)
        params["primary_release_year"] = year

    numeric_filters = {
        "vote_average.gte": (0, 10),
        "vote_average.lte": (0, 10),
        "vote_count.gte": (0, 10000000),
        "with_runtime.gte": (1, 500),
        "with_runtime.lte": (1, 500),
    }
    for name, (minimum, maximum) in numeric_filters.items():
        value = request.GET.get(name, "")
        if value:
            try:
                number = float(value) if name.startswith("vote_average") else int(value)
            except ValueError:
                return JsonResponse({"detail": f"{name} must be a valid number."}, status=400)
            if not minimum <= number <= maximum:
                return JsonResponse({"detail": f"{name} must be between {minimum} and {maximum}."}, status=400)
            params[name] = number

    for name in ("with_original_language", "region", "watch_region"):
        value = request.GET.get(name, "").strip()
        if value:
            if not re.fullmatch(r"[a-zA-Z]{2}", value):
                return JsonResponse({"detail": f"{name} must be a two-letter code."}, status=400)
            params[name] = value.lower() if name == "with_original_language" else value.upper()

    for name in ("with_watch_providers", "with_keywords", "with_people", "with_companies"):
        value = request.GET.get(name, "")
        if value:
            if not re.fullmatch(r"\d{1,10}(?:[|,]\d{1,10})*", value):
                return JsonResponse({"detail": f"{name} must contain numeric TMDB IDs."}, status=400)
            params[name] = value

    for name in ("primary_release_date.gte", "primary_release_date.lte"):
        value = request.GET.get(name, "")
        if value:
            if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
                return JsonResponse({"detail": f"{name} must use YYYY-MM-DD."}, status=400)
            params[name] = value

    if "with_watch_providers" in params and "watch_region" not in params:
        return JsonResponse({"detail": "Choose a region when filtering by streaming provider."}, status=400)

    return _response(lambda: _catalog_page(request, "/discover/movie", params))


def _with_tv_genres(payload):
    try:
        genre_list = _tmdb("/genre/tv/list", {"language": "en-US"}).get("genres", [])
        names = {genre["id"]: genre["name"] for genre in genre_list}
        payload["results"] = [
            {**show, "genre_names": [names[item] for item in show.get("genre_ids", []) if item in names]}
            for show in payload.get("results", [])
        ]
    except MovieServiceError:
        pass
    return payload


@require_GET
def series(request):
    page_value = request.GET.get("page", "1")
    query = request.GET.get("query", "").strip()
    if query and not 2 <= len(query) <= 100:
        return JsonResponse({"detail": "Enter a series title between 2 and 100 characters."}, status=400)

    view = request.GET.get("view", "popular")
    if view not in {"popular", "airing_today", "on_tv", "top_rated"}:
        return JsonResponse({"detail": "Choose a supported series collection."}, status=400)

    sort_aliases = {
        "popularity": "popularity.desc",
        "rating": "vote_average.desc",
        "newest": "first_air_date.desc",
        "title": "name.asc",
    }
    requested_sort = request.GET.get("sort", "rating" if view == "top_rated" else "popularity")
    if requested_sort not in sort_aliases:
        return JsonResponse({"detail": "Choose a supported series sort order."}, status=400)

    has_filters = any(request.GET.get(name, "") for name in (
        "genre", "year", "language", "vote_average.gte", "vote_count.gte",
        "status", "with_runtime.gte", "with_runtime.lte",
        "first_air_date.gte", "first_air_date.lte",
    ))

    if query:
        path = "/search/tv"
        params = {"query": query, "include_adult": "false", "language": "en-US"}
    elif view == "airing_today" and not has_filters:
        path = "/tv/airing_today"
        params = {"language": "en-US"}
    elif view == "on_tv" and not has_filters:
        path = "/tv/on_the_air"
        params = {"language": "en-US"}
    elif view == "top_rated" and not has_filters:
        path = "/tv/top_rated"
        params = {"language": "en-US"}
    else:
        path = "/discover/tv"
        default_sort = "rating" if view == "top_rated" else "popularity"
        effective_sort = request.GET.get("sort", default_sort)
        params = {"language": "en-US", "sort_by": sort_aliases[effective_sort]}
        if view == "airing_today":
            today = date.today().isoformat()
            params.update({"air_date.gte": today, "air_date.lte": today})
        elif view == "on_tv":
            params.update({"air_date.gte": date.today().isoformat(), "air_date.lte": (date.today() + timedelta(days=7)).isoformat()})

        genre_ids = request.GET.get("genre", "")
        if genre_ids:
            if not re.fullmatch(r"\d{1,4}(?:[|,]\d{1,4})*", genre_ids):
                return JsonResponse({"detail": "Genre filters must contain numeric TV genre IDs."}, status=400)
            params["with_genres"] = genre_ids

        year = request.GET.get("year", "")
        if year:
            if not re.fullmatch(r"(?:18|19|20|21)\d{2}", year):
                return JsonResponse({"detail": "Enter a valid four-digit first air year."}, status=400)
            params["first_air_date_year"] = year

        for name in ("first_air_date.gte", "first_air_date.lte"):
            value = request.GET.get(name, "")
            if value:
                if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
                    return JsonResponse({"detail": f"{name} must use YYYY-MM-DD."}, status=400)
                params[name] = value

        language = request.GET.get("language", "").strip()
        if language:
            if not re.fullmatch(r"[a-zA-Z]{2}", language):
                return JsonResponse({"detail": "Language must be a two-letter code."}, status=400)
            params["with_original_language"] = language.lower()

        for name in ("vote_average.gte", "vote_count.gte", "with_runtime.gte", "with_runtime.lte"):
            value = request.GET.get(name, "")
            if value:
                try:
                    number = float(value) if name == "vote_average.gte" else int(value)
                except ValueError:
                    return JsonResponse({"detail": f"{name} must be a valid number."}, status=400)
                if number < 0:
                    return JsonResponse({"detail": f"{name} must not be negative."}, status=400)
                params[name] = number

        status = request.GET.get("status", "")
        status_ids = {"Returning Series": "0", "In Production": "2", "Ended": "3"}
        if status:
            if status not in status_ids:
                return JsonResponse({"detail": "Choose a supported series status."}, status=400)
            params["with_status"] = status_ids[status]

    try:
        if not page_value.isdigit() or not 1 <= int(page_value) <= 334:
            raise MovieServiceError("Page must be a number from 1 to 334.", 400)
        return _response(lambda: _catalog_page(request, path, params, genre_type="tv"))
    except MovieServiceError as error:
        return JsonResponse({"detail": error.message}, status=error.status)


@require_GET
def series_details(request, series_id):
    return _response(lambda: _tmdb(
        "/tv/" + str(series_id),
        {
            "language": "en-US",
            "include_image_language": "en,null",
            "append_to_response": "credits,videos,images,content_ratings,external_ids",
        },
    ))


@require_GET
def details(request, movie_id):
    return _response(lambda: _tmdb(
        "/movie/" + str(movie_id),
        {
            "language": "en-US",
            "include_image_language": "en,null",
            "append_to_response": ",".join((
                "credits", "videos", "images", "keywords",
                "release_dates", "external_ids", "translations", "watch/providers",
                "reviews", "lists", "alternative_titles",
            )),
        },
    ))


@require_GET
def genres(request):
    return _response(lambda: _tmdb("/genre/movie/list", {"language": "en-US"}))


@require_GET
def tv_genres(request):
    return _response(lambda: _tmdb("/genre/tv/list", {"language": "en-US"}))


@require_GET
def watch_providers(request):
    region = request.GET.get("region", "IN").strip().upper()
    if not re.fullmatch(r"[A-Z]{2}", region):
        return JsonResponse({"detail": "Region must be a two-letter country code."}, status=400)
    return _response(lambda: _tmdb("/watch/providers/movie", {
        "watch_region": region,
        "language": "en-US",
    }))
