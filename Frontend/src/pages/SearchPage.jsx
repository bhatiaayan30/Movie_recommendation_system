import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { Search } from "lucide-react";
import useApi from "../hooks/useApi";
import MovieGrid, { EmptyState, ErrorState, LoadingGrid } from "../components/MovieGrid";
import Pagination from "../components/Pagination";

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const currentQuery = params.get("query") || "";
  const requestedPage = Number(params.get("page") || 1);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const [draft, setDraft] = useState(currentQuery);
  const [genre, setGenre] = useState("");
  const [year, setYear] = useState("");
  const [language, setLanguage] = useState("");
  const [minimumRating, setMinimumRating] = useState("");
  const [sort, setSort] = useState("popularity.desc");
  const [suggestionQuery, setSuggestionQuery] = useState(currentQuery);
  const results = useApi(currentQuery.trim().length >= 2 ? "/movies/search/?query=" + encodeURIComponent(currentQuery) + "&page=" + page : null);
  const suggestions = useApi(suggestionQuery.trim().length >= 2 ? "/movies/search/?query=" + encodeURIComponent(suggestionQuery) : null);
  const genres = useApi("/genres/");
  useEffect(() => setDraft(currentQuery), [currentQuery]);
  useEffect(() => {
    const timer = setTimeout(() => setSuggestionQuery(draft.trim()), 400);
    return () => clearTimeout(timer);
  }, [draft]);
  const movies = useMemo(() => {
    const list = [...(results.data?.results || [])];
    const filtered = list.filter((movie) =>
      (!genre || (movie.genre_ids || []).map(String).includes(genre)) &&
      (!year || movie.release_date?.slice(0, 4) === year) &&
      (!language || movie.original_language === language) &&
      (!minimumRating || Number(movie.vote_average || 0) >= Number(minimumRating)),
    );
    if (sort === "vote_average.desc") filtered.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    if (sort === "primary_release_date.desc") filtered.sort((a, b) => (b.release_date || "").localeCompare(a.release_date || ""));
    return filtered;
  }, [results.data, genre, year, language, minimumRating, sort]);
  const submit = (event) => {
    event.preventDefault();
    setParams(draft.trim() ? { query: draft.trim(), page: "1" } : {});
  };
  return <main className="page-main search-page">
    <section className="page-heading compact-heading"><p className="eyebrow"><Search size={14} /> THE STORY STARTS WITH A SEARCH</p><h1>What are you<br /><em>in the mood for?</em></h1><p>Search movie titles, then narrow in on the one that feels right.</p></section>
    <form className="big-search" role="search" onSubmit={submit}><Search size={20} /><input list="movie-title-suggestions" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Try a title, like Interstellar…" aria-label="Search movie titles" /><datalist id="movie-title-suggestions">{(suggestions.data?.results || []).slice(0, 8).map((movie) => <option key={movie.id} value={movie.title} />)}</datalist><button type="submit">Search <span>→</span></button></form>
    {currentQuery && <section className="content-section">
      <div className="catalog-toolbar"><div><p className="eyebrow">SEARCH RESULTS</p><h2>For “{currentQuery}”</h2></div><div className="search-filters">
        <label className="sort-control">Genre <select value={genre} onChange={(event) => setGenre(event.target.value)}><option value="">All genres</option>{(genres.data?.genres || []).map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
        <label className="sort-control">Year <input className="year-filter" value={year} inputMode="numeric" maxLength={4} onChange={(event) => setYear(event.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="Any" aria-label="Filter release year" /></label>
        <label className="sort-control">Language <select value={language} onChange={(event) => setLanguage(event.target.value)}><option value="">Any</option><option value="en">English</option><option value="hi">Hindi</option><option value="ja">Japanese</option><option value="ko">Korean</option><option value="es">Spanish</option></select></label>
        <label className="sort-control">Rating <select value={minimumRating} onChange={(event) => setMinimumRating(event.target.value)}><option value="">Any</option><option value="5">5+</option><option value="6">6+</option><option value="7">7+</option><option value="8">8+</option></select></label>
        <label className="sort-control">Sort <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="popularity.desc">Popular</option><option value="vote_average.desc">Top rated</option><option value="primary_release_date.desc">Newest</option></select></label>
      </div></div>
      {results.loading ? <LoadingGrid count={10} /> : results.error ? <ErrorState message={results.error} onRetry={results.retry} /> : movies.length ? <><MovieGrid movies={movies} /><Pagination page={page} totalPages={results.data?.total_pages} onChange={(nextPage) => setParams({ query: currentQuery, page: String(nextPage) })} /></> : <EmptyState title="No matches found" copy="Try a different title, year, or genre and we’ll take another look." />}
    </section>}
    {!currentQuery && <EmptyState title="Start with a title" copy="Your movie search will show up here, ready to refine by genre, year, and rating." />}
  </main>;
}
