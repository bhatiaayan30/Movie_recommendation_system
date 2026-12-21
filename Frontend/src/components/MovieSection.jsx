import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import MovieGrid, { EmptyState, ErrorState, LoadingGrid } from "./MovieGrid";

export function SectionHeader({ eyebrow, title, to }) {
  return <div className="section-heading"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>{to && <Link className="text-link" to={to}>See all <ArrowUpRight size={15} /></Link>}</div>;
}

export default function MovieSection({ eyebrow, title, to, feed, compact = false }) {
  const movies = feed.data?.results || [];
  return (
    <section className="content-section">
      <SectionHeader eyebrow={eyebrow} title={title} to={to} />
      {feed.loading ? <LoadingGrid count={5} /> : feed.error ? <ErrorState message={feed.error} onRetry={feed.retry} /> : movies.length ? <MovieGrid movies={movies} compact={compact} /> : <EmptyState title="No films in this collection yet" copy="Check back soon for more picks from the movie collection." />}
    </section>
  );
}
