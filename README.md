# Movzen

Movzen is a React movie discovery app with a Django API proxy for TMDB movie data.

## Start locally

On Windows, double-click `start-movzen.cmd`. It opens persistent terminals for Django and Vite. Open the **Local** URL printed in the Movzen Website terminal; Vite automatically picks another port if its default is already in use.

For local setup, create `Backend/.venv`, run `pip install -r requirements.txt` from the repository root for the complete environment, and run `npm install` from `Frontend`. The backend deployment requirements are separate from the PyTorch training stack so Vercel does not bundle the large ML libraries into the API. For an NVIDIA GPU, install the matching PyTorch wheel using the [official selector](https://pytorch.org/get-started/locally/). Then launch `start-movzen.cmd` again.

## GitHub and Vercel deployment

Keep `Backend/.env` and all real tokens out of Git. The checked-in `.env.example` files contain placeholders only. Create two Vercel projects from this repository:

1. **Frontend:** set Root Directory to `Frontend`. Vercel detects Vite; add `VITE_API_BASE_URL=https://YOUR-BACKEND-DOMAIN/api` for Production and Preview. `Frontend/vercel.json` handles client-side routes.
2. **Backend:** set Root Directory to `Backend`. Vercel detects Django. Add `TMDB_ACCESS_TOKEN`, a random private `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=false`, `DJANGO_ALLOWED_HOSTS=YOUR-BACKEND-DOMAIN`, and `MOVEZEN_FRONTEND_ORIGINS=https://YOUR-FRONTEND-DOMAIN` in Vercel Project Settings → Environment Variables. Add preview origins there too, then redeploy.

Deploy the backend first, then set its URL in the frontend's `VITE_API_BASE_URL` and deploy the frontend. The Django API is read-only and uses short-lived in-memory cache; it does not require persistent storage for catalog responses.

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

Movzen uses TMDB movie search, discover, trending, popular, top-rated, now-playing, upcoming, genres, watch-provider, similar-film, and recommendation data. Movie pages also use TMDB credits, videos, images, keywords, release dates, external IDs, translations, reviews, lists, alternative titles, production data, budget, revenue, and collection metadata when those fields are available. TMDB image paths are rendered through `image.tmdb.org`; missing images keep their poster or text fallback.

This product uses the TMDB API but is not endorsed or certified by TMDB. The footer credits the source and displays a TMDB logo. See [TMDB's API documentation](https://developer.themoviedb.org/docs) and [logo and attribution guidance](https://www.themoviedb.org/about/logos-attribution).

## Current product scope

The React app includes routed Home, Discover, Movies, Genres, Recommendations, Watchlist, Search, movie details, and Profile/Settings screens. Catalog discovery supports genre, year, original language, rating, runtime, streaming provider and region, and sort filters. Watchlist, watched history, ratings, profile details, and appearance preferences are saved in the local browser for this first stage. For ML, use owned interaction signals and separately licensed datasets unless TMDB grants written permission for ML use; details are in [ML/README.md](ML/README.md). Production authentication and MongoDB persistence are not connected yet.
