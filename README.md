# MOVZEN

MOVZEN is a movie and TV discovery app built with React, Vite and Django. The Django API supplies TMDB catalog data to the frontend. The personalized ML recommender is planned and is not connected yet.

## Local setup on Windows

Install Python 3.12, the Python Launcher, Node.js and a frontend package manager. From the repository root in PowerShell, install the dependencies:

```powershell
py -3.12 -m pip install -r Backend/requirements.txt
Set-Location Frontend
pnpm install --frozen-lockfile
Set-Location ..
```

If you use npm instead, run `npm ci` inside `Frontend`.

Copy `Backend/.env.example` to `Backend/.env` if it does not already exist. For local use, set `DJANGO_DEBUG=true` and add your TMDB API Read Access Token to `TMDB_ACCESS_TOKEN`. Leave `GOOGLE_CLIENT_ID` empty unless you are configuring Google sign-in. Keep the local environment file out of Git.

Double-click `start-movzen.cmd`. It applies Django migrations and opens the API and website terminals. Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). Django runs at [http://127.0.0.1:8000/](http://127.0.0.1:8000/). The launcher uses the Python 3.12 installation above.

To use a Python virtual environment instead, create it with `py -3.12 -m venv Backend/.venv`, install `Backend/requirements.txt` with its Python executable, then run migrations and `manage.py runserver` using that executable from `Backend`. Start Vite separately with `pnpm dev` from `Frontend`.

## Current features

- Home, Discover, Movies, Series, movie and series details, search and filters.
- Watchlist, watched history and ratings stored in the browser.
- Email sign-up, sign-in, sign-out and profile editing through Django. Local accounts use SQLite. Profile photos remain on the device.
- Settings for theme, colors, fonts, streaming region and reduced motion.
- A payment plans preview. Checkout is not connected.
- A signed-in For you page showing the model connection placeholder.

Google sign-in is optional. Set the Google web client ID in `Frontend/.env` as `VITE_GOOGLE_CLIENT_ID` and in `Backend/.env` as `GOOGLE_CLIENT_ID`, then restart both servers. Configure the local origins in the Google client settings.

## TMDB integration

Without a token, the frontend can use its local demo catalog. With a token, Django requests live catalog data and briefly caches successful responses. The last local check confirmed trending, details, genres and series responses. Search, popular and discover requests also returned connection errors during that check, so their live behavior needs another check.

This product uses the TMDB API but is not endorsed or certified by TMDB. See the [TMDB API documentation](https://developer.themoviedb.org/docs) and [attribution guidance](https://www.themoviedb.org/about/logos-attribution).

## Machine learning and next work

The ML workspace contains dependencies and data-use guidance. Training scripts, a trained model, evaluation and a recommendation API remain to be implemented. See [ML/README.md](ML/README.md) and [the project checklist](Docs/PROJECT_CHECKLIST.md).

MongoDB remains planned. Watchlist, history and ratings do not yet sync to accounts. The local SQLite account database is not a durable production deployment solution.

## Deployment

The repository contains Vercel configuration for the frontend and Django API. Use separate projects rooted at `Frontend` and `Backend`. Set the frontend's `VITE_API_BASE_URL` to the backend URL ending in `/api`. Configure the backend environment variables described in `Backend/.env.example` for the deployed domains.

The current account database uses local SQLite. A persistent database and deployment verification are still needed for production accounts. The ML dependencies in `ML/requirements.txt` are separate from the API runtime.
