# Movzen

Movzen is a React movie discovery app with a Django API proxy for TMDB movie data.

## Start locally

On Windows, double-click `start-movzen.cmd`. It opens persistent terminals for Django and Vite. Open the **Local** URL printed in the Movzen Website terminal; Vite automatically picks another port if its default is already in use.

If dependencies are not installed yet, run `pip install -r requirements.txt` from `Backend` after creating `.venv`, and run `npm install` from `Frontend`. Then launch `start-movzen.cmd` again.

The site works in local demo mode without a TMDB token, including search, genres, movie details, similar-film recommendations, watchlist, ratings, watched history, and saved profile and appearance settings. Add `TMDB_ACCESS_TOKEN` to `Backend/.env` to use live catalog data. The development server proxies `/api` to Django.

## TMDB access

Request an API Read Access Token in your TMDB account settings and keep it in Backend/.env. The browser calls the Django proxy; it never receives the token. The proxy returns a setup message when the token is missing and caches successful catalog responses briefly.

Movzen uses TMDB movie search, discover, trending, popular, top-rated, upcoming, details, similar-film, and genre endpoints. This product uses the TMDB API but is not endorsed or certified by TMDB.

## Current product scope

The React app includes routed Home, Discover, Movies, Genres, Recommendations, Watchlist, Search, movie details, and Profile/Settings screens. Watchlist, watched history, ratings, profile details, and appearance preferences are saved in the local browser for this first stage. Production authentication and MongoDB persistence are not connected yet.
