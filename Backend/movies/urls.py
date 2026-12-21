from django.urls import path

from . import auth_views, views

urlpatterns = [
    path("auth/session/", auth_views.session, name="auth-session"),
    path("auth/profile/", auth_views.update_profile, name="auth-profile"),
    path("auth/signup/", auth_views.signup, name="auth-signup"),
    path("auth/login/", auth_views.email_login, name="auth-login"),
    path("auth/google/", auth_views.google_login, name="auth-google"),
    path("auth/logout/", auth_views.signout, name="auth-logout"),
    path("movies/trending/", views.trending, name="movie-trending"),
    path("movies/popular/", views.popular, name="movie-popular"),
    path("movies/top-rated/", views.top_rated, name="movie-top-rated"),
    path("movies/upcoming/", views.upcoming, name="movie-upcoming"),
    path("movies/now-playing/", views.now_playing, name="movie-now-playing"),
    path("movies/search/", views.search, name="movie-search"),
    path("people/search/", views.people_search, name="people-search"),
    path("movies/discover/", views.discover, name="movie-discover"),
    path("series/", views.series, name="series-catalog"),
    path("series/genres/", views.tv_genres, name="series-genres"),
    path("series/<int:series_id>/", views.series_details, name="series-details"),
    path("movies/<int:movie_id>/", views.details, name="movie-details"),
    path("genres/", views.genres, name="movie-genres"),
    path("watch/providers/", views.watch_providers, name="movie-watch-providers"),
]
