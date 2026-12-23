"""Sparse hybrid movie recommendation helpers. IDs are MovieLens movie IDs."""

import re

import numpy as np
import pandas as pd
from scipy import sparse
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import normalize
from threadpoolctl import threadpool_limits


COMPONENTS = ("content", "collaborative", "factor", "popularity")
DEFAULT_WEIGHTS = (0.30, 0.30, 0.25, 0.15)


def _genre_tokens(value):
    return ["genre_" + re.sub(r"\W+", "_", genre.lower()).strip("_")
            for genre in str(value).split("|") if genre and genre != "(no genres listed)"]


def _scale(values):
    values = np.asarray(values, dtype=np.float32).ravel()
    span = float(values.max() - values.min())
    return (values - values.min()) / span if span > 1e-8 else np.zeros_like(values)


def _positive_scale(values):
    values = np.maximum(np.asarray(values, dtype=np.float32).ravel(), 0)
    return values / values.max() if values.max() > 1e-8 else np.zeros_like(values)


def fit_model(ratings, movies, n_components=32, seed=42):
    """Fit genre, item similarity, popularity and latent factor components."""
    if ratings.empty:
        raise ValueError("Training ratings are empty.")
    ids = np.sort(ratings["movieId"].unique())
    index = {int(mid): i for i, mid in enumerate(ids)}
    items = movies.set_index("movieId").reindex(ids).reset_index()
    genre_text = items["genres"].fillna("").astype(str)
    # Keep the original genre representation for the legacy comparison.
    legacy_vec = TfidfVectorizer(token_pattern=r"(?u)\b\w+\b", dtype=np.float32)
    legacy_content = legacy_vec.fit_transform(genre_text.str.replace("|", " ", regex=False)).tocsr()
    decades = items["title"].fillna("").str.extract(r"\((\d{4})\)\s*$")[0]
    def features(genres, year):
        tokens = _genre_tokens(genres)
        if pd.notna(year):
            tokens.append("decade_" + str(int(year) // 10 * 10))
        return " ".join(tokens)
    text = [features(g, y) for g, y in zip(genre_text, decades)]
    vectorizer = TfidfVectorizer(token_pattern=r"(?u)\b\w+\b", dtype=np.float32)
    content = vectorizer.fit_transform(text).tocsr()

    users = np.sort(ratings["userId"].unique())
    user_index = {int(uid): i for i, uid in enumerate(users)}
    item_rows = ratings["movieId"].map(index).to_numpy(dtype=int)
    user_cols = ratings["userId"].map(user_index).to_numpy(dtype=int)
    values = ratings["rating"].to_numpy(dtype=np.float32)
    positive = values > 3
    collab = sparse.csr_matrix((values[positive] - 3,
                                (item_rows[positive], user_cols[positive])),
                               shape=(len(ids), len(users)), dtype=np.float32)
    collab = normalize(collab, norm="l2", axis=1).tocsr()
    stats = ratings.groupby("movieId")["rating"].agg(["count", "mean"]).reindex(ids)
    mean = float(ratings["rating"].mean())
    popularity = ((stats["count"] * stats["mean"] + 20 * mean) /
                  (stats["count"] + 20)).to_numpy(dtype=np.float32)

    # Missing ratings are zero residuals in this sparse approximation.
    residuals = values - popularity[item_rows]
    matrix = sparse.csr_matrix((residuals, (user_cols, item_rows)),
                               shape=(len(users), len(ids)), dtype=np.float32)
    dimensions = min(n_components, len(users) - 1, len(ids) - 1)
    if dimensions < 1:
        raise ValueError("At least two users and movies are needed.")
    svd = TruncatedSVD(n_components=dimensions, n_iter=5, random_state=seed)
    with threadpool_limits(limits=2):
        svd.fit(matrix)
    return {"movie_ids": ids, "item_index": index, "items": items,
            "content": content, "legacy_content": legacy_content,
            "vectorizer": vectorizer, "collaborative": collab,
            "popularity": popularity, "factors": svd.components_.T.copy(),
            "version": 2}


def score_components(model, history=None, preferred_genres=()):
    """Compute reusable scores from a movieId/rating history."""
    history = (pd.DataFrame(columns=["movieId", "rating"]) if history is None
               else history[["movieId", "rating"]].dropna().drop_duplicates("movieId", keep="last"))
    index = model["item_index"]
    known = history.loc[history["movieId"].isin(index)].copy()
    idx = known["movieId"].map(index).to_numpy(dtype=int)
    ratings = known["rating"].to_numpy(dtype=np.float32)
    pop = _scale(model["popularity"])
    zeros = np.zeros_like(pop)
    content = zeros.copy()
    collab = zeros.copy()
    factor = pop.copy()
    legacy_content = zeros.copy()
    legacy_collab = zeros.copy()
    if len(idx):
        signed = ratings - 3
        content = _positive_scale(model["content"] @ (model["content"][idx].T @ signed))
        collab = _positive_scale(model["collaborative"] @ (model["collaborative"][idx].T @ signed))
        positive = ratings > 3
        if positive.any():
            pos_idx, weights = idx[positive], ratings[positive] - 3
            legacy_content = _scale(model["legacy_content"] @
                                    (model["legacy_content"][pos_idx].T @ weights))
            legacy_collab = _scale(model["collaborative"] @
                                   (model["collaborative"][pos_idx].T @ weights))
        # Estimate a new user's latent preferences from their observed ratings.
        factors = model["factors"]
        observed = factors[idx]
        residuals = ratings - model["popularity"][idx]
        ridge = np.eye(factors.shape[1], dtype=np.float32) * 0.1
        with threadpool_limits(limits=2):
            user_vector = np.linalg.solve(observed.T @ observed + ridge,
                                          observed.T @ residuals)
            factor = _scale(model["popularity"] + factors @ user_vector)
    if preferred_genres and not len(idx):
        tokens = [token for genre in preferred_genres for token in _genre_tokens(genre)]
        query = model["vectorizer"].transform([" ".join(tokens)])
        content = _positive_scale((model["content"] @ query.T).toarray())
    return {"content": content, "collaborative": collab, "factor": factor,
            "popularity": pop, "legacy_content": legacy_content,
            "legacy_collaborative": legacy_collab,
            "has_history": bool(len(idx)), "has_genres": bool(preferred_genres),
            "seen": set(history["movieId"].astype(int))}


def combine(components, weights=DEFAULT_WEIGHTS, method="hybrid"):
    if method == "popular":
        return components["popularity"]
    if method == "legacy":
        return (0.45 * components["legacy_content"] +
                0.40 * components["legacy_collaborative"] +
                0.15 * components["popularity"])
    if method != "hybrid":
        raise ValueError("Unknown recommendation method.")
    weights = np.asarray(weights, dtype=float)
    if len(weights) != len(COMPONENTS) or (weights < 0).any() or weights.sum() <= 0:
        raise ValueError("Provide four nonnegative weights with a positive sum.")
    if not components["has_history"]:
        if components["has_genres"]:
            return 0.7 * components["content"] + 0.3 * components["popularity"]
        return components["popularity"]
    return sum(w * components[name] for w, name in zip(weights / weights.sum(), COMPONENTS))


def rank_movies(model, components, scores, n=10, diversity=0.0, pool_size=100):
    """Rank unseen movies; optionally rerank a shortlist for genre variety."""
    if n < 1 or not 0 <= diversity <= 1:
        raise ValueError("n must be positive and diversity must be between 0 and 1.")
    ids = model["movie_ids"]
    candidates = np.flatnonzero(~np.isin(ids, list(components["seen"])))
    order = candidates[np.lexsort((ids[candidates], -scores[candidates]))]
    if diversity and len(order):
        pool = order[:max(n, pool_size)].tolist()
        selected = []
        similarity = np.zeros(len(pool), dtype=np.float32)
        while pool and len(selected) < n:
            best = int(np.argmax((1 - diversity) * scores[pool] - diversity * similarity))
            chosen = pool.pop(best)
            selected.append(chosen)
            similarity = np.delete(similarity, best)
            if pool:
                similarities = (model["content"][pool] @ model["content"][chosen].T).toarray().ravel()
                similarity = np.maximum(similarity, similarities)
        order = np.asarray(selected, dtype=int)
    chosen = order[:n]
    result = model["items"].iloc[chosen][["movieId", "title", "genres"]].copy()
    result["score"] = scores[chosen]
    return result.reset_index(drop=True)


def recommend(model, history=None, n=10, weights=None,
              diversity=None, preferred_genres=()):
    if weights is None:
        weights = model.get("weights", DEFAULT_WEIGHTS)
    if diversity is None:
        diversity = model.get("diversity", 0.10)
    components = score_components(model, history, preferred_genres)
    scores = combine(components, weights)
    return rank_movies(model, components, scores, n=n, diversity=diversity)
