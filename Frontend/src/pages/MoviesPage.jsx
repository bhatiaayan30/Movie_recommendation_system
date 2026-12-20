import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { Film, RotateCcw } from "lucide-react";
import useApi from "../hooks/useApi";
import MovieGrid, { EmptyState, ErrorState, LoadingGrid } from "../components/MovieGrid";
import Pagination from "../components/Pagination";

const regions = [["IN", "India"], ["US", "United States"], ["GB", "United Kingdom"], ["CA", "Canada"], ["AU", "Australia"]];
const languages = [["", "Any language"], ["en", "English"], ["hi", "Hindi"], ["ja", "Japanese"], ["ko", "Korean"], ["es", "Spanish"], ["fr", "French"], ["ta", "Tamil"], ["te", "Telugu"]];
const sortOptions = [["popularity.desc", "Popular"], ["vote_average.desc", "Top rated"], ["primary_release_date.desc", "Newest"], ["primary_release_date.asc", "Oldest"], ["revenue.desc", "Box office"]];

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchText = (searchParams.get("query") || "").trim();
  const activeSearch = searchText.length >= 2 ? searchText : "";
  const [sort, setSort] = useState("popularity.desc");
  const [page, setPage] = useState(1);
  const [genre, setGenre] = useState(() => searchParams.get("genre") || "");
  const [year, setYear] = useState("");
  const [language, setLanguage] = useState("");
  const [minimumRating, setMinimumRating] = useState("");
  const [runtime, setRuntime] = useState("");
  const [region, setRegion] = useState("IN");
  const [provider, setProvider] = useState("");
  useEffect(() => { setPage(1); }, [activeSearch]);
  const genres = useApi("/genres/");
  const providerList = useApi("/watch/providers/?region=" + region);
  const providerOptions = useMemo(() => providerList.data?.results || [], [providerList.data]);
  const query = new URLSearchParams({ sort_by: sort, page: String(page) });
  if (genre) query.set("with_genres", genre);
  if (year.length === 4) query.set("year", year);
  if (language) query.set("with_original_language", language);
  if (minimumRating) query.set("vote_average.gte", minimumRating);
  if (runtime === "short") query.set("with_runtime.lte", "100");
  if (runtime === "medium") { query.set("with_runtime.gte", "100"); query.set("with_runtime.lte", "150"); }
  if (runtime === "long") query.set("with_runtime.gte", "150");
  if (provider) { query.set("with_watch_providers", provider); query.set("watch_region", region); }
  const feed = useApi(activeSearch.length >= 2
    ? "/movies/search/?query=" + encodeURIComponent(activeSearch) + "&page=" + page
    : "/movies/discover/?" + query.toString());
  const clearFilters = () => { setGenre(""); setSearchParams({}); setYear(""); setLanguage(""); setMinimumRating(""); setRuntime(""); setProvider(""); setPage(1); };

  const update = (setter) => (event) => { setter(event.target.value); setPage(1); };

  return <main className="page-main">
    <section className="page-heading compact-heading"><p className="eyebrow"><Film size={14} /> THE MOVIE SHELF</p><h1>All the films.<br /><em>All the feelings.</em></h1><p>Browse TMDB’s movie catalog and shape the results around the kind of night you want.</p></section>
    <section className="content-section">
      <div className="catalog-toolbar"><div><p className="eyebrow">{activeSearch ? "SEARCH RESULTS" : "THE FULL PICTURE"}</p><h2>{activeSearch ? "Matches for “" + activeSearch + "”" : "Movies to explore"}</h2></div>{!activeSearch && <label className="sort-control">Sort by <select value={sort} onChange={update(setSort)}>{sortOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>}</div>
      {!activeSearch && <div className="movie-filter-panel" aria-label="Filter movie catalog">
        <label className="sort-control">Genre <select value={genre} onChange={(event) => { const value = event.target.value; setGenre(value); setSearchParams(value ? { genre: value } : {}); setPage(1); }}><option value="">Every genre</option>{(genres.data?.genres || []).map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
        <label className="sort-control">Year <input className="year-filter" value={year} inputMode="numeric" maxLength={4} onChange={(event) => { setYear(event.target.value.replace(/\D/g, "").slice(0, 4)); setPage(1); }} placeholder="Any" aria-label="Filter release year" /></label>
        <label className="sort-control">Original language <select value={language} onChange={update(setLanguage)}>{languages.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
        <label className="sort-control">TMDB rating <select value={minimumRating} onChange={update(setMinimumRating)}><option value="">Any rating</option><option value="5">5+</option><option value="6">6+</option><option value="7">7+</option><option value="8">8+</option></select></label>
        <label className="sort-control">Runtime <select value={runtime} onChange={update(setRuntime)}><option value="">Any length</option><option value="short">Under 100 min</option><option value="medium">100–150 min</option><option value="long">150+ min</option></select></label>
        <label className="sort-control">Streaming region <select value={region} onChange={(event) => { setRegion(event.target.value); setProvider(""); setPage(1); }}>{regions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
        <label className="sort-control">Provider <select value={provider} onChange={update(setProvider)}><option value="">Any provider</option>{providerOptions.map((item) => <option value={item.provider_id} key={item.provider_id}>{item.provider_name}</option>)}</select></label>
        <button className="filter-reset" type="button" onClick={clearFilters}><RotateCcw size={14} /> Clear filters</button>
      </div>}
      {activeSearch && <button className="filter-reset search-clear-button" type="button" onClick={clearFilters}><RotateCcw size={14} /> Clear search</button>}
      {feed.loading ? <LoadingGrid count={15} /> : feed.error ? <ErrorState message={feed.error} onRetry={feed.retry} /> : feed.data?.results?.length ? <><p className="result-count">{Number(feed.data.total_results || 0).toLocaleString()} movies in these results</p><MovieGrid movies={feed.data.results} /><Pagination page={page} totalPages={feed.data.total_pages} onChange={setPage} /></> : <EmptyState title="No movies found" copy={activeSearch ? "Try a different title." : "Try a wider year, a different region, or fewer filters."} />}
    </section>
  </main>;
}
