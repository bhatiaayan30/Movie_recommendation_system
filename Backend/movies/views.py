import hashlib
import json
import re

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
    return _response(lambda: _with_genres(_tmdb("/search/movie", {
        "query": query,
        "include_adult": "false",
        "language": language,
        "page": _page(request),
    })))


@require_GET
def discover(request):
    params = {"language": "en-US", "page": _page(request), "include_adult": "false"}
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

    return _response(lambda: _with_genres(_tmdb("/discover/movie", params)))


@require_GET
def details(request, movie_id):
    return _response(lambda: _tmdb(
        "/movie/" + str(movie_id),
        {
            "language": "en-US",
            "include_image_language": "en,null",
            "append_to_response": ",".join((
                "credits", "videos", "images", "keywords", "recommendations", "similar",
                "release_dates", "external_ids", "translations", "watch/providers",
                "reviews", "lists", "alternative_titles",
            )),
        },
    ))


@require_GET
def similar(request, movie_id):
    return _response(lambda: _with_genres(_tmdb(
        "/movie/" + str(movie_id) + "/similar",
        {"language": "en-US", "page": _page(request)},
    )))


@require_GET
def genres(request):
    return _response(lambda: _tmdb("/genre/movie/list", {"language": "en-US"}))


@require_GET
def watch_providers(request):
    region = request.GET.get("region", "IN").strip().upper()
    if not re.fullmatch(r"[A-Z]{2}", region):
        return JsonResponse({"detail": "Region must be a two-letter country code."}, status=400)
    return _response(lambda: _tmdb("/watch/providers/movie", {
        "watch_region": region,
        "language": "en-US",
    }))
