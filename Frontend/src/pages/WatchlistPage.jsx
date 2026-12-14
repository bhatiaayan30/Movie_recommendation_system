import { Link } from "react-router";
import { useMemo, useState } from "react";
import { BookmarkCheck, Compass } from "lucide-react";
import { useApp } from "../context/AppContext";
import MovieGrid, { EmptyState } from "../components/MovieGrid";

export default function WatchlistPage() {
  const { watchlist, watched, toggleWatchlist } = useApp();
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("saved");
  const visible = useMemo(() => {
    const watchedIds = new Set(watched.map((movie) => String(movie.id)));
    const result = watchlist.filter((movie) => filter === "all" || (filter === "watched" ? watchedIds.has(String(movie.id)) : !watchedIds.has(String(movie.id))));
    if (sort === "title") result.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    if (sort === "rating") result.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    if (sort === "release") result.sort((a, b) => (b.release_date || "").localeCompare(a.release_date || ""));
    return result;
  }, [watchlist, watched, filter, sort]);
  return <main className="page-main">
    <section className="page-heading compact-heading"><p className="eyebrow"><BookmarkCheck size={14} /> YOUR PERSONAL REEL</p><h1>For a night<br /><em>just like this.</em></h1><p>Every story you save, together in one place.</p></section>
    <section className="content-section"><div className="section-heading"><div><p className="eyebrow">SAVED FOR LATER</p><h2>My watchlist <span className="count-badge">{watchlist.length}</span></h2></div></div>
      {watchlist.length ? <><div className="watchlist-toolbar"><div className="watchlist-filters" role="group" aria-label="Filter watchlist">{[["all", "All saved"], ["unwatched", "Not watched"], ["watched", "Watched"]].map(([value, label]) => <button key={value} className={filter === value ? "filter-pill active" : "filter-pill"} type="button" onClick={() => setFilter(value)}>{label}</button>)}</div><label className="sort-control">Sort <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="saved">Recently saved</option><option value="title">Title</option><option value="rating">Rating</option><option value="release">Release date</option></select></label></div>{visible.length ? <MovieGrid movies={visible} onRemove={toggleWatchlist} /> : <EmptyState title="No films in this filter" copy="Try another watchlist filter to see your saved films." />}</> : <div className="empty-watchlist"><EmptyState title="Your watchlist is waiting" copy="Save films as you explore and we’ll keep them close for your next movie night." /><Link className="button button-primary" to="/discover"><Compass size={15} /> Discover films</Link></div>}
    </section>
  </main>;
}
