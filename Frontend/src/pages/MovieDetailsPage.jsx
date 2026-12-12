import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, BookmarkPlus, Check, Clock3, Heart, Play, Star } from "lucide-react";
import { imageUrl } from "../api/tmdb";
import useApi from "../hooks/useApi";
import { useApp } from "../context/AppContext";
import MovieGrid, { EmptyState, ErrorState, LoadingGrid } from "../components/MovieGrid";

function formatRuntime(minutes) {
  return minutes ? Math.floor(minutes / 60) + "h " + (minutes % 60) + "m" : "Feature film";
}

export default function MovieDetailsPage() {
  const { id } = useParams();
  const details = useApi("/movies/" + id + "/");
  const similar = useApi("/movies/" + id + "/similar/");
  const { watchlist, watched, ratings, toggleWatchlist, toggleWatched, saveRating } = useApp();
  const [playing, setPlaying] = useState(false);
  const movie = details.data;
  const saved = watchlist.some((item) => String(item.id) === String(id));
  const alreadyWatched = watched.some((item) => String(item.id) === String(id));
  const userRating = ratings[String(id)]?.rating || "";
  const trailer = movie?.videos?.results?.find((video) => video.site === "YouTube" && video.type === "Trailer");
  useEffect(() => {
    if (movie?.title) document.title = movie.title + " — Movzen";
    return () => { document.title = "Movzen — Find your next favorite"; };
  }, [movie?.title]);

  if (details.loading) return <main className="page-main detail-loading"><LoadingGrid count={3} /></main>;
  if (details.error) return <main className="page-main"><ErrorState message={details.error} onRetry={details.retry} /></main>;
  if (!movie) return null;
  const credits = movie.credits?.cast?.slice(0, 8) || [];
  const director = movie.credits?.crew?.find((person) => person.job === "Director");
  const film = { ...movie, title: movie.title };

  return <main className="detail-main">
    <Link className="back-link" to="/discover"><ArrowLeft size={15} /> Back to discovery</Link>
    <section className="detail-hero" style={{ backgroundImage: movie.backdrop_path ? "linear-gradient(90deg,rgba(12,14,11,.98) 1%,rgba(12,14,11,.84) 48%,rgba(12,14,11,.18) 100%),linear-gradient(0deg,#10120f,transparent 55%),url(" + imageUrl(movie.backdrop_path, "w1280") + ")" : undefined }}>
      <div className="detail-copy"><p className="eyebrow">{movie.genres?.map((genre) => genre.name).join(" · ") || "FEATURE FILM"}</p><h1>{movie.title}</h1><div className="detail-meta"><span><Star size={15} fill="currentColor" /> {Number(movie.vote_average || 0).toFixed(1)} <small>TMDB</small></span><span>{movie.release_date?.slice(0, 4) || "—"}</span><span><Clock3 size={14} /> {formatRuntime(movie.runtime)}</span></div><p className="detail-tagline">{movie.tagline}</p><p className="detail-overview">{movie.overview || "No synopsis has been added yet."}</p>
        <div className="hero-actions"><button className={saved ? "button button-primary" : "button button-primary"} type="button" onClick={() => toggleWatchlist(film)}>{saved ? <Check size={16} /> : <BookmarkPlus size={16} />}{saved ? "In your watchlist" : "Add to watchlist"}</button><button className={alreadyWatched ? "button button-glass active" : "button button-glass"} type="button" onClick={() => toggleWatched(film)}><Check size={16} />{alreadyWatched ? "Watched" : "Mark watched"}</button>{trailer && <button className="button button-glass" type="button" onClick={() => setPlaying(true)}><Play size={15} /> Trailer</button>}</div>
        <label className="rating-select">Your rating <select value={userRating} onChange={(event) => saveRating(film, Number(event.target.value))}><option value="">Rate this film</option>{Array.from({ length: 10 }, (_, index) => index + 1).map((rating) => <option value={rating} key={rating}>{rating} / 10</option>)}</select></label>
      </div>
      {movie.poster_path && <img className="detail-poster" src={imageUrl(movie.poster_path)} alt={"Poster for " + movie.title} />}
    </section>
    {credits.length > 0 && <section className="cast-section"><div><p className="eyebrow">THE PEOPLE BEHIND THE STORY</p><h2>Cast &amp; crew</h2>{director && <p className="director-credit">Directed by <strong>{director.name}</strong></p>}</div><div className="cast-list">{credits.map((person) => <span key={person.id}><strong>{person.name}</strong><small>{person.character}</small></span>)}</div></section>}
    {movie.production_companies?.length > 0 && <p className="production-credit"><span>PRODUCTION</span>{movie.production_companies.slice(0, 3).map((company) => company.name).join(" · ")}</p>}
    <section className="content-section"><div className="section-heading"><div><p className="eyebrow">KEEP THE FEELING GOING</p><h2>More like this</h2></div></div>{similar.loading ? <LoadingGrid count={5} /> : similar.error ? <ErrorState message={similar.error} onRetry={similar.retry} /> : similar.data?.results?.length ? <MovieGrid movies={similar.data.results} /> : <EmptyState title="No similar films yet" copy="Explore another movie and keep the discovery going." />}</section>
    {playing && trailer && <div className="trailer-overlay" role="presentation" onClick={() => setPlaying(false)}><div className="trailer-modal" role="dialog" aria-modal="true" aria-label="Official movie trailer" onClick={(event) => event.stopPropagation()}><button className="trailer-close" type="button" onClick={() => setPlaying(false)} aria-label="Close trailer">×</button><iframe src={"https://www.youtube-nocookie.com/embed/" + trailer.key + "?autoplay=1"} title={movie.title + " official trailer"} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div></div>}
  </main>;
}
