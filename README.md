# Movzen

Movzen is a React movie discovery app with a Django API proxy for TMDB movie data.

## Start locally

On Windows, double-click `start-movzen.cmd`. It opens persistent terminals for Django and Vite. Open the **Local** URL printed in the Movzen Website terminal; Vite automatically picks another port if its default is already in use.

For local setup, create `Backend/.venv`, run `pip install -r requirements.txt` from the repository root for the complete environment, and run `npm install` from `Frontend`. The backend deployment requirements are separate from the PyTorch training stack so Vercel does not bundle the large ML libraries into the API. For an NVIDIA GPU, install the matching PyTorch wheel using the [official selector](https://pytorch.org/get-started/locally/). Then launch `start-movzen.cmd` again.

## GitHub and Vercel deployment

Keep `Backend/.env` and all real tokens out of Git. The checked-in `.env.example` files contain placeholders only. Create two Vercel projects from this repository:

1. **Frontend:** set Root Directory to `Frontend` (or use the repository-root config, which builds `Frontend`). Vercel detects Vite; add `VITE_API_BASE_URL=https://YOUR-BACKEND-DOMAIN/api` for Production and Preview. This must point to the deployed Django backend, not the frontend domain. `Frontend/vercel.json` handles client-side routes.
2. **Backend:** set Root Directory to `Backend`. Vercel detects Django. Add `TMDB_ACCESS_TOKEN`, a random private `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=false`, `DJANGO_ALLOWED_HOSTS=YOUR-BACKEND-DOMAIN`, and `MOVEZEN_FRONTEND_ORIGINS=https://YOUR-FRONTEND-DOMAIN` in Vercel Project Settings → Environment Variables. Add preview origins there too, then redeploy.

Deploy the backend first, then set its URL in the frontend's `VITE_API_BASE_URL` and redeploy the frontend. `TMDB_ACCESS_TOKEN` must be set on the Backend Vercel project; setting it only on the Frontend project cannot work because the browser never receives that secret. After deployment, opening `https://YOUR-BACKEND-DOMAIN/api/movies/popular/` should return JSON. If `/api/movies/popular/` on the frontend shows the website HTML or an API connection error, its `VITE_API_BASE_URL` is missing or points to the wrong domain. The Django API is read-only and uses short-lived in-memory cache; it does not require persistent storage for catalog responses.

## Python environments

- `Backend/requirements.txt`: small Django/TMDB API runtime dependencies for local backend and Vercel.
- `ML/requirements.txt`: PyTorch and data-science packages for local/offline experimentation.
- Root `requirements.txt`: includes both sets for a full local development environment.

The site works in local demo mode without a TMDB token. To enable the live catalog, open the existing `Backend/.env` file and paste your TMDB API Read Access Token after `TMDB_ACCESS_TOKEN=`. Keep the token there; the browser only calls the Django proxy. Restart the backend after saving the token. The development server proxies `/api` to Django.

## TMDB access

Request an API Read Access Token in your TMDB account settings and keep it in `Backend/.env`:

```dotenv
TMDB_ACCESS_TOKEN=paste_your_read_access_token_here
```

`Backend/.env` is ignored by git. Never put this token in `Frontend/.env`, React code, or a public repository. The proxy returns a setup message when the token is missing and caches successful catalog responses briefly.

Movzen uses TMDB movie search, discover, trending, popular, top-rated, now-playing, upcoming, genres, and watch-provider data. Movie discovery and search show 30 results per page by combining TMDB's 20-result source pages. Movie and TV catalog pages support up to TMDB's 500 source pages (10,000 results) for a query; decade, year, genre, language, and rating filters split discovery into smaller catalog ranges so users can reach more titles across the full catalog. Movie pages also use TMDB credits, videos, images, keywords, release dates, external IDs, translations, reviews, lists, alternative titles, production data, budget, revenue, and collection metadata when those fields are available. TMDB image paths are rendered through `image.tmdb.org`; missing images keep their poster or text fallback. The `For you` page is reserved for the Movzen ML recommender and does not show generic recommendation movies.

This product uses the TMDB API but is not endorsed or certified by TMDB. The footer credits the source and displays a TMDB logo. See [TMDB's API documentation](https://developer.themoviedb.org/docs) and [logo and attribution guidance](https://www.themoviedb.org/about/logos-attribution).

## Current product scope

The React app includes routed Home, Discover, Movies, Series, For you, Watchlist, movie details, Profile, Settings, Personalization, Sign in, and Sign up screens. Header search opens matching results within Movies; the old `/search` URL redirects to Movies, and `/genres` preserves its genre filter when redirecting. Movie discovery supports genre, year, original language, rating, runtime, streaming provider and region, and sort filters. Series use live TMDB TV search, popular, airing today, on TV, top-rated, genre, year, language, status, episode runtime, vote, and sort filters; local demo data is used when the API is not configured. Watchlist, watched history, ratings, appearance, streaming region, and reduced-motion preferences are saved in the local browser. Signed-in name, email, and phone details are stored by Django in local SQLite; guest profile details and profile photos remain local. Email sign-up and sign-in use Django sessions and CSRF protection; the For you route requires an authenticated session. Google sign-in uses Google Identity Services and server-side ID-token verification, and needs the same Google web client ID in `Frontend/.env` (`VITE_GOOGLE_CLIENT_ID`) and `Backend/.env` (`GOOGLE_CLIENT_ID`). For ML, use owned interaction signals and separately licensed datasets unless TMDB grants written permission for ML use; details are in [ML/README.md](ML/README.md). Production account persistence still uses local SQLite pending the planned MongoDB integration.

For local Google setup, add the web client ID from your Google OAuth client to both environment files, add `http://127.0.0.1:5173` and `http://localhost:5173` as authorized JavaScript origins, install `Backend/requirements.txt`, run `py -3.15 manage.py migrate`, then restart both dev servers. The Google button is rendered by Google's Identity Services library; the browser client ID is public configuration, while ID-token verification stays on the Django server.
