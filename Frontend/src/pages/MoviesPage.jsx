import { useState } from "react";
import { useSearchParams } from "react-router";
import { Film } from "lucide-react";
import useApi from "../hooks/useApi";
import MovieGrid, { EmptyState, ErrorState, LoadingGrid } from "../components/MovieGrid";
import Pagination from "../components/Pagination";

const sortOptions = [
  ["popularity.desc", "Popular"],
  ["vote_average.desc", "Top rated"],
  ["primary_release_date.desc", "Newest"],
  ["upcoming", "Upcoming"],
];

export default function MoviesPage() {
  const [params] = useSearchParams();
  const [sort, setSort] = useState(() => params.get("sort") === "rating" ? "vote_average.desc" : params.get("sort") === "upcoming" ? "upcoming" : "popularity.desc");
  const [page, setPage] = useState(1);
  const feed = useApi(sort === "upcoming" ? "/movies/upcoming/?page=" + page : "/movies/discover/?sort_by=" + encodeURIComponent(sort) + "&page=" + page);
  return <main className="page-main">
    <section className="page-heading compact-heading"><p className="eyebrow"><Film size={14} /> THE MOVIE SHELF</p><h1>All the films.<br /><em>All the feelings.</em></h1><p>Explore a living collection of films from across every genre and era.</p></section>
    <section className="content-section">
      <div className="catalog-toolbar"><div><p className="eyebrow">THE FULL PICTURE</p><h2>Movies to explore</h2></div><label className="sort-control">Sort by <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>{sortOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label></div>
      {feed.loading ? <LoadingGrid count={15} /> : feed.error ? <ErrorState message={feed.error} onRetry={feed.retry} /> : feed.data?.results?.length ? <><MovieGrid movies={feed.data.results} /><Pagination page={page} totalPages={feed.data.total_pages} onChange={setPage} /></> : <EmptyState title="No movies found" copy="Try a different sort or come back for another look." />}
    </section>
  </main>;
}
