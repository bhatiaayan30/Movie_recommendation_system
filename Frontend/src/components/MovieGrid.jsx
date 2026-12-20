import { Clapperboard } from "lucide-react";
import MovieCard from "./MovieCard";

export function LoadingGrid({ count = 10 }) {
  return <div className="movie-grid" aria-label="Loading movies">{Array.from({ length: count }, (_, index) => <div className="movie-skeleton" key={index}><div /><span /><i /></div>)}</div>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-card error-state" role="alert">
      <span className="state-icon"><Clapperboard size={21} /></span>
      <h3>The reel stopped</h3>
      <p>{message}</p>
      {onRetry && <button className="quiet-button" type="button" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function EmptyState({ title = "Nothing on this reel yet", copy }) {
  return <div className="state-card"><span className="state-icon"><Clapperboard size={21} /></span><h3>{title}</h3><p>{copy}</p></div>;
}

export default function MovieGrid({ movies = [], compact = false, onRemove, mediaType = "movie" }) {
  return <div className={compact ? "movie-grid compact-grid" : "movie-grid"}>{movies.map((movie) => <MovieCard key={movie.id} movie={movie} compact={compact} onRemove={onRemove} mediaType={mediaType} />)}</div>;
}
