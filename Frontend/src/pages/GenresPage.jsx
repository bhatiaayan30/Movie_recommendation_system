import { useSearchParams } from "react-router";
import { Layers3 } from "lucide-react";
import useApi from "../hooks/useApi";
import MovieGrid, { EmptyState, ErrorState, LoadingGrid } from "../components/MovieGrid";
import Pagination from "../components/Pagination";

export default function GenresPage() {
  const [params, setParams] = useSearchParams();
  const genreId = params.get("genre") || "";
  const requestedPage = Number(params.get("page") || 1);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const genres = useApi("/genres/");
  const movies = useApi((genreId ? "/movies/discover/?with_genres=" + encodeURIComponent(genreId) : "/movies/discover/?sort_by=popularity.desc") + "&page=" + page);
  const activeGenre = genres.data?.genres?.find((genre) => String(genre.id) === genreId);
  return <main className="page-main">
    <section className="page-heading compact-heading"><p className="eyebrow"><Layers3 size={14} /> FIND YOUR KIND OF STORY</p><h1>Pick a genre.<br /><em>Settle into a world.</em></h1><p>From edge-of-your-seat to easy-going, there’s a film for every feeling.</p></section>
    <section className="genre-browser"><p className="eyebrow">EXPLORE THE COLLECTION</p>{genres.loading ? <p className="subtle-copy">Gathering genres…</p> : genres.error ? <ErrorState message={genres.error} onRetry={genres.retry} /> : <div className="genre-chips">{(genres.data?.genres || []).map((genre, index) => <button type="button" onClick={() => setParams(genreId === String(genre.id) ? {} : { genre: String(genre.id) })} className={"genre-chip genre-tone-" + (index % 5) + (genreId === String(genre.id) ? " selected" : "")} key={genre.id}><span>{String(index + 1).padStart(2, "0")}</span>{genre.name}<b>↗</b></button>)}</div>}</section>
    <section className="content-section"><div className="section-heading"><div><p className="eyebrow">GENRE COLLECTION</p><h2>{activeGenre?.name || "Most popular films"}</h2></div></div>{movies.loading ? <LoadingGrid /> : movies.error ? <ErrorState message={movies.error} onRetry={movies.retry} /> : movies.data?.results?.length ? <><MovieGrid movies={movies.data.results} /><Pagination page={page} totalPages={movies.data.total_pages} onChange={(nextPage) => setParams(genreId ? { genre: genreId, page: String(nextPage) } : { page: String(nextPage) })} /></> : <EmptyState title="No films in this collection" copy="Choose another genre or browse all popular films." />}</section>
  </main>;
}
