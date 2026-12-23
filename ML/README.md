# MOVZEN machine learning

This directory is reserved for recommendation experiments and training. The app currently shows a placeholder on the signed-in For you page. There is no connected model, training pipeline or evaluation report yet.

## Workspace

- Keep training scripts and notebooks in `ML/`.
- Store raw and processed datasets under `Data/raw/` and `Data/processed/`.
- Save generated model artifacts under `ML/models/`.
- Install experiment dependencies with `py -3.12 -m pip install -r ML/requirements.txt` from the repository root. The API has its own smaller requirements file in `Backend/`.

## Data and training plan

1. Choose a separately licensed dataset and record its source and terms.
2. Prepare stable IDs, ratings and reproducible data splits.
3. Build a popularity baseline and a content similarity model, then compare a collaborative filtering model.
4. Evaluate held-out recommendations and document quality, coverage and response time.
5. Connect the selected model to Django and the For you page.

Use TMDB responses for catalog display. Before using TMDB content or joining feedback to TMDB IDs for model training, obtain written permission or clarification from TMDB. Keep training datasets and first-party activity separate from TMDB catalog data until that permission is established.
