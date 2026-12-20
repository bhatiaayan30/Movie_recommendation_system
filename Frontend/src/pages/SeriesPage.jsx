import { useEffect, useState } from "react";
import { Tv } from "lucide-react";
import useApi from "../hooks/useApi";
import MovieGrid, { EmptyState, ErrorState, LoadingGrid } from "../components/MovieGrid";
import Pagination from "../components/Pagination";

export default function SeriesPage() {
  const [page, setPage] = useState(1);
  const feed = useApi("/series/?page=" + page);
  useEffect(() => { document.title = "Series | Movzen"; }, []);

  return <main className="page-main">
    <section className="page-heading compact-heading"><p className="eyebrow"><Tv size={14} /> SERIES TO STAY WITH</p><h1>Stories that<br /><em>keep unfolding.</em></h1><p>Find a new world to return to, one episode at a time.</p></section>
    <section className="content-section">
      <div className="catalog-toolbar"><div><p className="eyebrow">THE SERIES SHELF</p><h2>Series to explore</h2></div></div>
      <p className="series-data-note">This catalog uses sample titles for now. Live TV series data needs a Django API endpoint.</p>
      {feed.loading ? <LoadingGrid count={12} /> : feed.error ? <ErrorState message={feed.error} onRetry={feed.retry} /> : feed.data?.results?.length ? <><p className="result-count">{Number(feed.data.total_results || 0).toLocaleString()} series to explore</p><MovieGrid movies={feed.data.results} mediaType="series" /><Pagination page={page} totalPages={feed.data.total_pages} onChange={setPage} /></> : <EmptyState title="No series available" copy="Check back soon for more stories to follow." />}
    </section>
  </main>;
}
