# MOVZEN machine learning

This folder is reserved for the recommendation system. The signed-in For you page currently displays a placeholder. Training scripts, model artifacts, evaluation results and a serving endpoint are still pending.

## Folder plan

- Keep experiment scripts and notebooks in `ML/`.
- Store source datasets in `Data/raw/` and prepared data in `Data/processed/`.
- Store generated models in `ML/models/`.
- Record experiment settings, dataset versions and evaluation results alongside each experiment.

The repository ignores local datasets and common model artifact formats. Keep instructions for reproducing an experiment in version control.

## Install experiment dependencies

From the repository root, run

```powershell
py -3.12 -m pip install -r ML/requirements.txt
```

The ML environment includes data processing, classical machine learning, plotting and PyTorch packages. The Django API has a separate requirements file in `Backend/`. For GPU experiments, consult the [PyTorch installation selector](https://pytorch.org/get-started/locally/) for the appropriate build.

## Proposed training workflow

1. Select a separately licensed dataset and record its source, terms and version.
2. Prepare movie identifiers and user ratings. Document missing values, duplicates and any filtering.
3. Create reproducible training, validation and test splits.
4. Build a popularity baseline and a content similarity model. Compare them with collaborative filtering using the same held out data.
5. Measure ranking quality, coverage, diversity and response time. Review results for users with little or no history.
6. Save the chosen model and expose its recommendations through Django. Connect the response to the For you page.

## Data use

TMDB catalog responses are used for application display. Before using TMDB content or joining user feedback to TMDB identifiers for model training, obtain written permission or clarification from TMDB. Keep training data separate until the intended use is permitted.

MOVZEN plans to use Supabase for persistent account activity. The integration is not yet implemented. Once it exists, define how consent, deletion and account activity will be handled before using first party signals in experiments.
