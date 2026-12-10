# Movie Recommendation System  Project Checklist

This plan combines ideas from the six distinct repositories you shared (the `lanxuezaipiao/movie-recommendation-system` link appeared twice). It is stack-neutral: choose one Python web framework and build the simple version first, then add the advanced features that your data and evaluation support.

## 1. What to borrow from the repositories

| Repository | Useful ideas to carry into this project |
| --- | --- |
| [lanxuezaipiao/movie-recommendation-system](https://github.com/lanxuezaipiao/movie-recommendation-system) | Combine movie and user preference data; consider social relationships as an optional signal when you have reliable friend/follow data. Its approach is based on social filtering research. |
| [kishan0725/AJAX-Movie-Recommendation-System-with-Sentiment-Analysis](https://github.com/kishan0725/AJAX-Movie-Recommendation-System-with-Sentiment-Analysis) | Recommend similar titles from movie text/metadata using TF-IDF style vectors and cosine similarity; enrich results with TMDB metadata; make search responsive; treat review sentiment as an optional feature. |
| [khanhnamle1994/movielens](https://github.com/khanhnamle1994/movielens) | Compare content-based, collaborative, SVD/matrix-factorization, and deep-learning approaches on a common MovieLens dataset rather than assuming one model is best. Keep data preparation explicit. |
| [asif536/Movie-Recommender-System](https://github.com/asif536/Movie-Recommender-System) | Build a usermovie ratings table and use matrix factorization for personalized recommendations; let users rate movies and connect that feedback to a web UI and database. |
| [TimilsinaBimal/Watchly](https://github.com/TimilsinaBimal/Watchly) | Turn raw watch/rating history into a taste profile; support “Top Picks,” “Because you watched…,” genre/keyword/creator rows, exclusions, discovery controls, metadata enrichment, caching, and background refresh. Adapt its richer product ideas to movies only for this project. |
| [jalajthanaki/Movie_recommendation_engine](https://github.com/jalajthanaki/Movie_recommendation_engine) | Join MovieLens ratings with movie metadata, tags, credits, keywords, and external-ID links; compare a small dataset first and scale to a larger dataset only when the pipeline works. |

## 2. Recommended build order

### Phase 0  Define the first version

- [ ] Write a one-sentence goal, such as: “Given a movie or a user's ratings, return a ranked list of films they may enjoy.”
- [ ] Decide whether the first release supports anonymous visitors, registered users, or both.
- [ ] Decide the first catalog: **similar movies**, **personalized picks**, or both. A good MVP includes both, with popularity as a fallback.
- [ ] Set an initial scope: movies only; select target languages/regions if relevant; defer TV series and social-network features.
- [ ] Choose a starting dataset and define what counts as a positive preference (e.g., a high explicit rating, a favorite, or a watch/like event).
- [ ] Choose one framework (Flask, Django, or FastAPI), one database, and a simple deployment target. Avoid building parallel versions of the same service.
- [ ] Record success criteria before modeling: relevance at top K, useful coverage for sparse/new users, and acceptable response time.

### Phase 1  Set up the project and data sources

- [ ] Create a virtual environment and pin the Python and library versions.
- [ ] Set up a clear layout for application code, data-ingestion code, model code, templates/static assets, and documentation.
- [ ] Start with a small MovieLens dataset so iteration is fast; use a larger MovieLens release only after the pipeline and evaluation work end to end.
- [ ] Record the dataset source, its terms/license, download date, and any preprocessing steps.
- [ ] Decide whether TMDB will be used for posters, descriptions, genres, credits, and current movie details; read its API and attribution requirements.
- [ ] Keep API keys and database credentials in environment variables; add local secret files and downloaded/private data to `.gitignore`.
- [ ] Download or ingest data through repeatable scripts rather than hand-editing source files.
- [ ] Save a small sample or documented schema so the project can be understood without redistributing a full dataset.

### Phase 2  Model and prepare the data

- [ ] Define stable identifiers for movies and users; preserve source IDs and external IDs instead of relying on titles alone.
- [ ] Create a movie table with title, release year/date, genres, overview, keywords/tags, and optional director/cast fields.
- [ ] Create a ratings/events table with user ID, movie ID, rating or event type, and timestamp where available.
- [ ] Add external-ID mappings (for example, MovieLens/TMDB IDs) so metadata can be joined safely.
- [ ] Keep optional review text, sentiment, and social links in separate tables so missing optional data does not break core recommendations.
- [ ] Normalize titles and IDs; remove duplicate rows; inspect nulls, invalid ratings, malformed dates, and mismatched IDs.
- [ ] Check rating distributions, users per movie, movies per user, and matrix sparsity. Record how many records are removed by any minimum-activity filters.
- [ ] Build reproducible train/validation/test splits. Prefer a time-aware split when timestamps exist, so future activity does not leak into training.
- [ ] Keep data-cleaning and ID-join logic separate from model fitting so each stage can be rerun and inspected.

### Phase 3  Build recommendation baselines

- [ ] Implement a non-personalized baseline using popularity or a confidence-adjusted average rating.
- [ ] Implement **content-based similarity** using genres and tags first; add overview, keywords, director, and cast when data quality permits.
- [ ] Convert movie text/metadata into sparse TF-IDF or equivalent feature vectors; use cosine similarity to find similar movies.
- [ ] Implement a **collaborative-filtering** baseline from the usermovie rating matrix (item-item or user-user nearest neighbors).
- [ ] Implement a latent-factor model such as SVD/matrix factorization once the rating baseline is working.
- [ ] Compare each model against the same held-out data and simple baselines; keep the best model that meets quality and latency needs.
- [ ] Combine content and collaborative scores into a **hybrid** ranker; normalize component scores and tune weights on validation data.
- [ ] Add fallback behavior: use content/popularity for new users, popularity/content for movies with few ratings, and a clear empty state when no usable seed exists.
- [ ] Exclude movies the user has already rated or marked watched unless the product explicitly offers rewatches.

### Phase 4  Personalize, rank, and explain results

- [ ] Build a user taste profile from ratings, favorites, watched items, and other supported signals.
- [ ] Give explicit ratings and favorites clear weights; use watch history as a weaker implicit signal unless the user also liked the movie.
- [ ] Optionally reduce the influence of old activity or let users reset/edit their history.
- [ ] Add filters for excluded genres, release-year range, language, and minimum/maximum runtime only if the metadata is reliable.
- [ ] Add a discovery setting that can favor popular titles, balanced picks, or lesser-known films.
- [ ] Diversify the final list so the top results are not near-duplicates or all from one genre/creator.
- [ ] Add simple explanations such as “Because you liked X,” “Similar genres and tags,” or “People with similar ratings liked this.”
- [ ] Add separate rows only when useful: Top Picks, Because You Watched, genre/tag rows, and picks from favorite directors/actors.
- [ ] Keep social filtering optional; only use it if users have consented to provide meaningful social connections.

### Phase 5  Add movie search and user feedback

- [ ] Build title search with autocomplete or typo-tolerant matching; resolve the selected result to a movie ID, not just a raw title string.
- [ ] Create a movie detail view with poster, overview, year, genres, rating information, and a “similar movies” list.
- [ ] Create a personalized recommendations view with a clear empty state and a way to refresh or tune preferences.
- [ ] Let users rate, like/favorite, and mark a movie watched; persist each action and update the user profile/recommendations.
- [ ] Make rating edits and removals possible so bad input can be corrected.
- [ ] Use a responsive interface; AJAX/fetch can update search and results without a full page reload if it improves the experience.
- [ ] Make unavailable posters or metadata degrade gracefully rather than breaking the page.

### Phase 6  Add optional sentiment analysis

- [ ] Decide whether review sentiment answers a real product need; it is an enhancement, not a substitute for user ratings or recommendation evaluation.
- [ ] Use a review dataset or API whose access and reuse terms allow the project; do not make an unofficial scraper a required dependency.
- [ ] Store sentiment scores with their source and timestamp; distinguish sentiment about a movie from the current user's personal preference.
- [ ] Test sentiment quality on labeled examples before using it to rank or summarize movies.
- [ ] If useful, show sentiment as context (for example, review tone) or use it as a small ranking feature with a measured weight.

### Phase 7  Evaluate quality and behavior

- [ ] Compare popularity, content-based, collaborative, matrix-factorization, and hybrid approaches on the same split.
- [ ] For rating prediction, report MAE/RMSE; for ranked recommendations, report Precision@K/Recall@K and NDCG@K or MAP@K.
- [ ] Measure catalog coverage, recommendation diversity, and novelty so the system does not only show the most popular films.
- [ ] Evaluate new users, low-activity users, and popular/rare movies separately to expose cold-start gaps.
- [ ] Check that recommendations do not include training/test leakage or already-watched titles by mistake.
- [ ] Inspect example recommendation lists manually and ask a few target users whether the explanations and results make sense.
- [ ] Set a target response time and profile data loading, model inference, and external metadata calls.
- [ ] Record model version, dataset version, split method, and metrics so results can be reproduced.

### Phase 8  Make the service reliable and deployable

- [ ] Expose small, documented endpoints for search, movie details, similar movies, personalized picks, and rating/watch feedback.
- [ ] Choose SQLite for a local/single-user prototype or a server database such as PostgreSQL when deploying multi-user access.
- [ ] Validate request parameters and handle unknown movie IDs, missing users, and external API failures cleanly.
- [ ] Add timeouts, retries, and rate-limit handling for TMDB or other external services.
- [ ] Cache stable movie metadata and expensive recommendation results; define how user feedback invalidates or refreshes cached results.
- [ ] Keep large rating/feature matrices sparse; avoid building a dense all-movies text matrix in memory. Precompute or batch expensive work as the catalog grows.
- [ ] If periodic model/catalog refresh is needed, make it a background job and provide a safe fallback while new results are being generated.
- [ ] Add basic logs for errors, slow requests, data refreshes, and external API failures without logging secrets or unnecessary personal data.
- [ ] Document local setup, data download, environment variables, model training, and how to start the application.
- [ ] Deploy with secrets configured outside source control; verify the app starts from a clean environment and has a health check.

### Phase 9  Final release checklist

- [ ] A new user can find a movie and get a useful similar-movie list.
- [ ] A user can submit or change ratings and see personalized recommendations change accordingly.
- [ ] New/sparse users receive a fallback list instead of an error or blank screen.
- [ ] Results are ranked, diverse enough for the chosen product goal, and explainable at a basic level.
- [ ] Data sources, API attribution, and dataset terms are documented.
- [ ] Secrets, large datasets, and generated model artifacts are handled intentionally and are not accidentally committed.
- [ ] Setup and usage instructions work from a clean checkout.
- [ ] The evaluated model and its known limitations are documented before sharing the project.

## 3. Suggested MVP boundary

For a manageable first release, complete Phases 05 with a small MovieLens dataset, popularity fallback, content-based cosine similarity, one collaborative-filtering model, a simple hybrid, title search, movie detail pages, and rating feedback. Add matrix-factorization comparisons, sentiment, social signals, extensive taste-profile controls, and background refresh only after the MVP is usable and evaluated.

## 4. Source repositories

- [Social filtering and user/movie/social data](https://github.com/lanxuezaipiao/movie-recommendation-system)
- [Content-based recommendations, TMDB metadata, AJAX, and review sentiment](https://github.com/kishan0725/AJAX-Movie-Recommendation-System-with-Sentiment-Analysis)
- [MovieLens model comparisons](https://github.com/khanhnamle1994/movielens)
- [Web app with ratings and matrix factorization](https://github.com/asif536/Movie-Recommender-System)
- [Watch-history profiles, catalog types, personalization, caching, and integrations](https://github.com/TimilsinaBimal/Watchly)
- [MovieLens data and metadata preparation](https://github.com/jalajthanaki/Movie_recommendation_engine)
