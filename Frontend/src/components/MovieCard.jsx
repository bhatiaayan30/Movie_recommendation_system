import { useState } from "react";
import { Link } from "react-router";
import { Heart, Star } from "lucide-react";
import { imageUrl } from "../api/tmdb";
import { useApp } from "../context/AppContext";

export default function MovieCard({ movie, onRemove, compact = false }) {
  const [imageFailed, setImageFailed] = useState(false);
  const { watchlist, toggleWatchlist } = useApp();
  const saved = watchlist.some((item) => String(item.id) === String(movie.id));
  const title = movie.title || movie.name || "Untitled film";
  const year = movie.release_date?.slice(0, 4) || movie.first_air_date?.slice(0, 4);
  const rating = Number(movie.vote_average || 0);
  const poster = imageUrl(movie.poster_path);

  return (
    <article className={compact ? "movie-card compact" : "movie-card"}>
      <div className="poster-frame">
        <Link to={"/movies/" + movie.id} className="poster-link" aria-label={"View " + title}>
          {poster && !imageFailed ? <img src={poster} alt={"Poster for " + title} loading="lazy" onError={() => setImageFailed(true)} /> : <span className="poster-fallback"><FilmMark /></span>}
          <span className="poster-scrim" />
        </Link>
        {rating > 0 && <span className="poster-rating"><Star size={12} fill="currentColor" />{rating.toFixed(1)}</span>}
        <button className={saved ? "quick-save saved" : "quick-save"} type="button" onClick={() => onRemove ? onRemove(movie) : toggleWatchlist(movie)} aria-label={saved ? "Remove " + title + " from watchlist" : "Add " + title + " to watchlist"} title={saved ? "Remove from watchlist" : "Add to watchlist"}>
          <Heart size={17} fill={saved ? "currentColor" : "none"} />
        </button>
        <Link to={"/movies/" + movie.id} className="poster-open">View film <span>↗</span></Link>
      </div>
      <div className="movie-card-copy">
        <Link to={"/movies/" + movie.id} className="movie-card-title">{title}</Link>
        <div className="movie-card-meta"><span>{year || "Release date TBA"}</span>{movie.genre_names?.[0] && <><i /> <span>{movie.genre_names[0]}</span></>}</div>
      </div>
    </article>
  );
}

function FilmMark() {
  return <span className="fallback-mark">M</span>;
}
