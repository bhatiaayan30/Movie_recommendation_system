import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { Film, RotateCcw } from "lucide-react";
import useApi from "../hooks/useApi";
import MovieGrid, { EmptyState, ErrorState, LoadingGrid } from "../components/MovieGrid";
import Pagination from "../components/Pagination";
import { REGION_OPTIONS, useApp } from "../context/AppContext";

const languages = [["", "Any language"], ["en", "English"], ["hi", "Hindi"], ["ja", "Japanese"], ["ko", "Korean"], ["es", "Spanish"], ["fr", "French"], ["ta", "Tamil"], ["te", "Telugu"]];
const sortOptions = [["popularity.desc", "Popular"], ["vote_average.desc", "Top rated"], ["primary_release_date.desc", "Newest"], ["primary_release_date.asc", "Oldest"], ["revenue.desc", "Box office"]];
const decades = Array.from({ length: 15 }, (_, index) => 2020 - index * 10).map((start) => [String(start), `${start}s`]);

export default function MoviesPage() {
  const { preferences } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlGenre = searchParams.get("genre") || "";
  const searchText = (searchParams.get("query") || "").trim();
  const activeSearch = searchText.length >= 2 ? searchText : "";
  const [sort, setSort] = useState("popularity.desc");
  const [page, setPage] = useState(1);
  const [genre, setGenre] = useState(urlGenre);
  const [year, setYear] = useState("");
  const [decade, setDecade] = useState("");
  const [language, setLanguage] = useState("");
  const [minimumRating, setMinimumRating] = useState("");
  const [runtime, setRuntime] = useState("");
  const region = preferences.region;
  const [provider, setProvider] = useState("");
  const [filmmakerQuery, setFilmmakerQuery] = useState("");
  const [filmmaker, setFilmmaker] = useState(null);
  useEffect(() => { setGenre(urlGenre); }, [urlGenre]);
  useEffect(() => { setPage(1); if (activeSearch) { setFilmmaker(null); setFilmmakerQuery(""); } }, [activeSearch]);
  const genres = useApi("/genres/");
  const providerList = useApi("/watch/providers/?region=" + region);
  const providerOptions = useMemo(() => providerList.data?.results || [], [providerList.data]);
  const peopleSearch = useApi(filmmakerQuery.trim().length >= 2 ? "/people/search/?query=" + encodeURIComponent(filmmakerQuery.trim()) : "");
  const filmmakerOptions = useMemo(() => (peopleSearch.data?.results || []).filter((person) => ["Directing", "Writing", "Production", "Editing", "Camera"].includes(person.known_for_department)).slice(0, 6), [peopleSearch.data]);
  const query = new URLSearchParams({ sort_by: sort, page: String(page) });
  if (genre) query.set("with_genres", genre);
  if (year.length === 4) query.set("year", year);
  else if (decade) {
    query.set("primary_release_date.gte", decade + "-01-01");
    query.set("primary_release_date.lte", String(Number(decade) + 9) + "-12-31");
  }
  if (language) query.set("with_original_language", language);
  if (minimumRating) query.set("vote_average.gte", minimumRating);
  if (runtime === "short") query.set("with_runtime.lte", "100");
  if (runtime === "medium") { query.set("with_runtime.gte", "100"); query.set("with_runtime.lte", "150"); }
  if (runtime === "long") query.set("with_runtime.gte", "150");
  query.set("region", region);
  if (filmmaker) query.set("with_people", String(filmmaker.id));
  if (provider) { query.set("with_watch_providers", provider); query.set("watch_region", region); }
  const feed = useApi(activeSearch.length >= 2
    ? "/movies/search/?query=" + encodeURIComponent(activeSearch) + "&page=" + page
    : "/movies/discover/?" + query.toString());
  const clearFilters = () => { setGenre(""); setSearchParams({}); setYear(""); setDecade(""); setLanguage(""); setMinimumRating(""); setRuntime(""); setProvider(""); setFilmmaker(null); setFilmmakerQuery(""); setPage(1); };

  const update = (setter) => (event) => { setter(event.target.value); setPage(1); };

  return <main className="page-main">
    <section className="page-heading compact-heading"><p className="eyebrow"><Film size={14} /> THE MOVIE SHELF</p><h1>All the films.<br /><em>All the feelings.</em></h1><p>Explore the movie collection and shape the results around the kind of night you want.</p></section>
    <section className={activeSearch ? "content-section movie-catalog searching" : "content-section movie-catalog"}>
      <div className="catalog-toolbar"><div><p className="eyebrow">{activeSearch ? "SEARCH RESULTS" : "THE FULL PICTURE"}</p><h2>{activeSearch ? "Matches for “" + activeSearch + "”" : "Movies to explore"}</h2></div>{!activeSearch && <label className="sort-control">Sort by <select value={sort} onChange={update(setSort)}>{sortOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>}</div>
      {!activeSearch && <div className="movie-filter-panel" aria-label="Filter movie catalog">
        <label className="sort-control">Genre <select value={genre} onChange={(event) => { const value = event.target.value; setGenre(value); setSearchParams(value ? { genre: value } : {}); setPage(1); }}><option value="">Every genre</option>{(genres.data?.genres || []).map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
        <label className="sort-control">Year <input className="year-filter" value={year} inputMode="numeric" maxLength={4} onChange={(event) => { const value = event.target.value.replace(/\D/g, "").slice(0, 4); setYear(value); if (value) setDecade(""); setPage(1); }} placeholder="Any" aria-label="Filter release year" /></label>
        <label className="sort-control">Decade <select value={decade} disabled={Boolean(year)} onChange={(event) => { setDecade(event.target.value); setYear(""); setPage(1); }}>{[["", "Any decade"], ...decades].map(([value, label]) => <option value={value} key={value || "all"}>{label}</option>)}</select></label>
        <label className="sort-control">Original language <select value={language} onChange={update(setLanguage)}>{languages.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
        <label className="sort-control">Community rating <select value={minimumRating} onChange={update(setMinimumRating)}><option value="">Any rating</option><option value="5">5+</option><option value="6">6+</option><option value="7">7+</option><option value="8">8+</option></select></label>
        <label className="sort-control">Runtime <select value={runtime} onChange={update(setRuntime)}><option value="">Any length</option><option value="short">Under 100 min</option><option value="medium">100–150 min</option><option value="long">150+ min</option></select></label>
        <label className="sort-control">Provider in {REGION_OPTIONS.find(([code]) => code === region)?.[1] || region} <select value={provider} onChange={update(setProvider)}><option value="">Any provider</option>{providerOptions.map((item) => <option value={item.provider_id} key={item.provider_id}>{item.provider_name}</option>)}</select></label>
        <div className="filmmaker-filter">
          <label htmlFor="filmmaker-search">Filmmaker</label>
          {filmmaker && <span className="filmmaker-selected">{filmmaker.name}<button type="button" onClick={() => { setFilmmaker(null); setPage(1); }} aria-label={"Remove filmmaker filter for " + filmmaker.name}>×</button></span>}
          <input id="filmmaker-search" value={filmmakerQuery} onChange={(event) => setFilmmakerQuery(event.target.value.slice(0, 80))} placeholder="Search directors, writers…" autoComplete="off" role="combobox" aria-expanded={filmmakerQuery.trim().length >= 2 && filmmakerOptions.length > 0} aria-controls="filmmaker-options" />
          {filmmakerQuery.trim().length >= 2 && filmmakerOptions.length > 0 && <div id="filmmaker-options" className="filmmaker-options" role="listbox" aria-label="Filmmaker results">{filmmakerOptions.map((person) => <button key={person.id} type="button" role="option" aria-selected="false" onClick={() => { setFilmmaker({ id: person.id, name: person.name }); setFilmmakerQuery(""); setPage(1); }}><strong>{person.name}</strong><small>{person.known_for_department || "Filmmaker"}</small></button>)}</div>}
          {filmmakerQuery.trim().length >= 2 && peopleSearch.loading && <small className="filmmaker-hint">Looking up filmmakers…</small>}
        </div>
        <button className="filter-reset" type="button" onClick={clearFilters}><RotateCcw size={14} /> Clear filters</button>
      </div>}
      {activeSearch && <button className="filter-reset search-clear-button" type="button" onClick={clearFilters}><RotateCcw size={14} /> Clear search</button>}
      <div className="movie-results-column">{feed.loading ? <LoadingGrid count={15} /> : feed.error ? <ErrorState message={feed.error} onRetry={feed.retry} /> : feed.data?.results?.length ? <><p className="result-count">{Number(feed.data.total_results || 0).toLocaleString()} movies · 30 per page</p><p className="catalog-limit-note">Browse by decade, year, or genre to explore more titles.</p><MovieGrid movies={feed.data.results} /><Pagination page={page} totalPages={feed.data.total_pages} onChange={setPage} /></> : <EmptyState title="No movies found" copy={activeSearch ? "Try a different title." : "Try a wider year, a different region, or fewer filters."} />}</div>
    </section>
  </main>;
}
