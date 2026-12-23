# MOVZEN

MOVZEN is a movie and television discovery application. It brings catalog browsing, movie details, watchlists, viewing history, profile settings and a future personalized recommendation experience into one interface.

The frontend is built with React and Vite. Django provides the local API and requests catalog information from TMDB. Supabase is the chosen database platform for the next stage of development. The current Django configuration still points to a local SQLite database for accounts and sessions. Supabase has not been connected yet.

## What is available today

### Discover movies and series

The Home and Discover pages introduce the catalog. Movies and Series provide browsing and filtering by available metadata, including genre, year and language. Movie browsing also offers filters for runtime, rating and streaming availability. Detail pages show information such as descriptions, posters, credits and trailers when those fields are available.

The frontend calls Django for catalog requests. Django calls TMDB and briefly caches successful responses. A local demo catalog can provide sample content when TMDB is not configured. Live availability depends on the TMDB service and the network connection.

### Accounts and personal activity

Email signup, sign-in, sign-out and profile updates are implemented through Django. Google sign-in is available when the Google client configuration is supplied. Account names, email addresses and phone numbers currently use the Django database.

Watchlists, watched titles, ratings, profile photos and appearance preferences currently live in browser storage. They can remain on the same device across visits, but they do not yet synchronize between devices or accounts. The For you page requires sign-in and currently displays a placeholder until the recommendation model is connected.

### Appearance and settings

Settings include a streaming region and reduced motion preference. Personalization includes light and dark themes, custom colors and a choice of fonts. Changes are saved on the current device. The Payments page previews possible plans and does not collect payments.

## Project layout

| Location | Purpose |
| --- | --- |
| `Frontend/` | React pages, components, styles, browser state and API calls |
| `Backend/` | Django settings, catalog routes, account endpoints and database migrations |
| `Data/` | Planned location for raw and prepared recommendation datasets |
| `ML/` | Training dependencies, data-use guidance and saved model artifacts |
| `ml .ipynb` | Runnable recommendation training and evaluation notebook |
| `Docs/` | Project checklist, technology plan and brand notes |
| `Tests/` | Reserved for additional project tests; Django tests currently live in `Backend/movies/tests.py` |
| `start-movzen.cmd` | Windows launcher for the local website and API |

## Local setup on Windows

Install Python 3.12 with the Python Launcher, Node.js and either pnpm or npm. Open PowerShell in the repository root.

Install the backend dependencies using the Python version selected by the launcher.

```powershell
py -3.12 -m pip install -r Backend/requirements.txt
```

Install the frontend dependencies. Use one package manager for the installation.

```powershell
Set-Location Frontend
pnpm install --frozen-lockfile
Set-Location ..
```

If you use npm, run `npm ci` inside `Frontend` instead. The repository includes lockfiles for both package managers.

### Local configuration

Copy `Backend/.env.example` to `Backend/.env` if the local file does not already exist. Set `DJANGO_DEBUG=true` for local development and provide your TMDB API Read Access Token as the value of `TMDB_ACCESS_TOKEN`. Leave the Google client ID empty if you do not use Google sign-in. Keep local environment files outside version control.

For Google sign-in, set the same web client ID in `Frontend/.env` as `VITE_GOOGLE_CLIENT_ID` and in `Backend/.env` as `GOOGLE_CLIENT_ID`. Add the local frontend origins to the Google client configuration and restart both servers after changing the values.

### Start the application

From the repository root, run

```powershell
.\start-movzen.cmd
```

The launcher applies local Django migrations and opens terminals for Django and Vite. Keep the terminals open while using the app. Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/) for the website. Django listens on port 8000 and the Vite development server forwards API requests to it.

For a manual start, run these commands in the first terminal.

```powershell
Set-Location Backend
py -3.12 manage.py migrate
py -3.12 manage.py runserver 127.0.0.1:8000
```

In a second terminal, open `Frontend` and run `pnpm dev`. A virtual environment can also be used for manual backend startup. Install the backend requirements and run Django with the Python executable in that environment.

### Common startup issues

- If Python cannot be found, run `py --version` and confirm Python 3.12 is installed.
- If Vite cannot be found, install the frontend dependencies again from `Frontend`.
- If a port is already in use, close the earlier MOVZEN terminal before starting another copy.
- If catalog requests fail, check that the backend is running and the local TMDB token is configured. The last local check returned live trending, detail, genre and series data. Search, popular and discover requests also returned connection errors and need another check.

## Catalog routes

The main website routes include `/`, `/discover`, `/movies`, `/movies/:id`, `/series`, `/series/:id`, `/watchlist`, `/history`, `/recommendations`, `/profile`, `/settings`, `/personalization`, `/signin`, `/signup` and `/payments`.

Django exposes catalog endpoints under `/api/`, including movie search, discover, trending, popular, top rated, upcoming, details, genres, series and watch providers. Account endpoints are under `/api/auth/`. The route definitions are in `Backend/movies/urls.py`.

This product uses the TMDB API but is not endorsed or certified by TMDB. See the [TMDB documentation](https://developer.themoviedb.org/docs) and [attribution guidance](https://www.themoviedb.org/about/logos-attribution).

## Planned Supabase integration

Supabase is the intended persistent database platform. The current code has not yet switched to Supabase. The next implementation should connect Django to the chosen Supabase database workflow, create the required schema and migrate account storage. It should then store watchlists, ratings, watched events and preferences per account.

Plan how guest activity is handled when someone signs in, and verify that account data survives a restart and appears on another device. Decide whether Django authentication remains in use or whether Supabase Auth will be adopted before implementing the account migration. Supabase connection details will be documented once the integration exists.

## Recommendations and machine learning

The notebook trains a hybrid recommender from the local MovieLens-style files. Version 2 adds signed preferences, release decades, latent factors, validation of weights and diversity reranking. It compares the selected model with the original hybrid and popularity baseline on a later time period. Open `ml .ipynb` in Jupyter and run the cells in order. See [ML/README.md](ML/README.md) for the workflow and data-use notes.

The For you screen still shows a placeholder. Connecting the saved model to Django and resolving catalog identifiers remain future work.

## Deployment and next milestones

Vercel configuration is present for the frontend and Django API. The intended setup uses separate projects rooted at `Frontend` and `Backend`. Set `VITE_API_BASE_URL` to the deployed API base URL ending in `/api` and configure the backend environment for the deployed domains. Deployment has not been verified.

Before deploying account features, complete the Supabase integration and confirm that persistent account storage works in the deployed environment. Keep the large ML dependencies separate from the API runtime. Review [the project checklist](Docs/PROJECT_CHECKLIST.md) for the broader build plan.
