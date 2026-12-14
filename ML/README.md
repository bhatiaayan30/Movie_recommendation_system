# Movzen machine learning workspace

Install the training dependencies from the repository root with `pip install -r ML/requirements.txt`. Keep training scripts and notebooks here; keep raw and processed datasets under `Data/raw/` and `Data/processed/`, and save model artifacts under `ML/models/`. Dataset and model outputs are ignored by git.

## Data licensing

Use TMDB API data to display catalog information in the application. Do not use TMDB API data or TMDB content to train or build an ML/AI application unless TMDB has first granted written permission under a suitable agreement. The developer API terms restrict ML/AI use. Before joining user feedback to TMDB movie IDs or catalog features for training, get written permission or clarification from TMDB. Until then, build experiments from a separately licensed dataset and keep TMDB API responses out of the training pipeline.

Potential first-party signals include ratings, watchlist actions, watched events, skips, and timestamps. Keep these separate from TMDB catalog IDs/content until TMDB confirms in writing that they may be joined for model training.
