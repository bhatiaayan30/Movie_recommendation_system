import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { RotateCcw, Search, Sparkles, Tv } from "lucide-react";
import useApi from "../hooks/useApi";
import MovieGrid, { EmptyState, ErrorState, LoadingGrid } from "../components/MovieGrid";
import Pagination from "../components/Pagination";

const views = [
  ["popular", "Popular"],
  ["airing_today", "Airing today"],
  ["on_tv", "On TV"],
  ["top_rated", "Top rated"],
];

const fallbackGenres = [
  ["", "Every genre"], ["10759", "Action & Adventure"], ["16", "Animation"],
  ["35", "Comedy"], ["80", "Crime"], ["99", "Documentary"], ["18", "Drama"],
  ["10751", "Family"], ["9648", "Mystery"], ["10765", "Sci-Fi & Fantasy"],
  ["10768", "War & Politics"], ["37", "Western"],
];

const languages = [["", "Any language"], ["en", "English"], ["ko", "Korean"], ["ja", "Japanese"], ["hi", "Hindi"], ["es", "Spanish"]];
const sorts = [["popularity", "Most popular"], ["rating", "Highest rated"], ["newest", "Recently aired"], ["title", "Title A–Z"]];
const vibes = [["35", "Laugh & unwind"], ["9648", "Mystery mode"], ["10765", "Other worlds"]];
const decades = Array.from({ length: 15 }, (_, index) => 2020 - index * 10).map((start) => [String(start), `${start}s`]);

export default function SeriesPage() {
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [settledQuery, setSettledQuery] = useState(params.get("query") || "");
  const view = params.get("view") || "popular";
  const query = params.get("query") || "";
  const genre = params.get("genre") || "";
  const year = params.get("year") || "";
  const decade = params.get("decade") || "";
  const language = params.get("language") || "";
  const status = params.get("status") || "";
  const rating = params.get("rating") || "";
  const votes = params.get("votes") || "";
  const runtime = params.get("runtime") || "";
  const sort = params.get("sort") || (view === "top_rated" ? "rating" : "popularity");
  const genreFeed = useApi("/series/genres/");
  const genreOptions = genreFeed.data?.genres || fallbackGenres.map(([id, name]) => ({ id, name }));

  useEffect(() => { document.title = "Series | Movzen"; }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettledQuery(query), 300);
    return () => window.clearTimeout(timer);
  }, [query]);
  useEffect(() => { setPage(1); }, [view, query, genre, year, decade, language, status, rating, votes, runtime, sort]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === "query" });
  };
  const updateYear = (value) => {
    const next = new URLSearchParams(params);
    if (value) next.set("year", value);
    else next.delete("year");
    next.delete("decade");
    setParams(next);
  };
  const updateDecade = (value) => {
    const next = new URLSearchParams(params);
    if (value) next.set("decade", value);
    else next.delete("decade");
    next.delete("year");
    setParams(next);
  };

  const clearFilters = () => {
    const next = new URLSearchParams();
    if (view !== "popular") next.set("view", view);
    if (query) next.set("query", query);
    setParams(next);
    setPage(1);
  };

  const apiParams = new URLSearchParams({ view, page: String(page), sort });
  const activeQuery = settledQuery.trim().length >= 2 ? settledQuery.trim() : "";
  if (activeQuery) apiParams.set("query", activeQuery);
  else {
    if (genre) apiParams.set("genre", genre);
    if (/^(18|19|20|21)\d{2}$/.test(year)) apiParams.set("year", year);
    else if (/^(18|19|20|21)\d0$/.test(decade)) {
      apiParams.set("first_air_date.gte", decade + "-01-01");
      apiParams.set("first_air_date.lte", String(Number(decade) + 9) + "-12-31");
    }
    if (language) apiParams.set("language", language);
    if (rating) apiParams.set("vote_average.gte", rating);
    if (votes) apiParams.set("vote_count.gte", votes);
    if (status) apiParams.set("status", status);
    if (runtime === "short") apiParams.set("with_runtime.lte", "29");
    if (runtime === "medium") { apiParams.set("with_runtime.gte", "30"); apiParams.set("with_runtime.lte", "59"); }
    if (runtime === "long") apiParams.set("with_runtime.gte", "60");
  }
  const feed = useApi("/series/?" + apiParams.toString());
  const results = feed.data?.results || [];
  const activeFilterCount = [genre, year.length === 4 ? year : decade, language, status, rating, votes, runtime].filter(Boolean).length;

  return <main className="page-main series-page">
    <section className="page-heading compact-heading series-heading">
      <p className="eyebrow"><Tv size={14} /> THE SERIES GUIDE</p>
      <h1>Worlds worth<br /><em>coming back to.</em></h1>
      <p>Search series and explore shows from around the world.</p>
    </section>

    <section className="content-section series-catalog" aria-label="Browse TV series">
      <div className="series-view-tabs" role="tablist" aria-label="Series collections">
        {views.map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={view === value} className={view === value ? "series-view-tab active" : "series-view-tab"} onClick={() => updateParam("view", value)}>
          {label}{view === value && feed.data?.total_results > 0 && <span>{Number(feed.data.total_results).toLocaleString()}</span>}
        </button>)}
      </div>

      <div className="series-discovery-bar">
        <label className="series-search-field"><Search size={17} /><span className="sr-only">Search series by title</span><input type="search" value={query} onChange={(event) => updateParam("query", event.target.value.slice(0, 100))} placeholder="Search series by title" /></label>
        <label className="sort-control">Sort by <select value={sort} disabled={Boolean(activeQuery) || (["airing_today", "on_tv", "top_rated"].includes(view) && activeFilterCount === 0)} onChange={(event) => updateParam("sort", event.target.value)}>{sorts.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      </div>
      {query.trim().length === 1 && <p className="series-search-hint">Enter one more character to search series.</p>}

      <div className={activeQuery ? "series-browse-layout searching" : "series-browse-layout"}>
      <aside className="series-filter-sidebar">
      {!activeQuery && <>
        <div className="series-vibe-rail" aria-label="Quick picks by mood">
          <span><Sparkles size={14} /> Pick a vibe</span>
          {vibes.map(([value, label]) => <button className={genre === value ? "series-vibe active" : "series-vibe"} key={value} type="button" onClick={() => updateParam("genre", genre === value ? "" : value)}>{label}</button>)}
        </div>

        <div className="movie-filter-panel series-filter-panel" aria-label="Filter series catalog">
          <label className="sort-control">Genre <select value={genre} onChange={(event) => updateParam("genre", event.target.value)}><option value="">Every genre</option>{genreOptions.filter((item) => item.id).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label className="sort-control">First aired <input className="year-filter" value={year} inputMode="numeric" maxLength={4} onChange={(event) => updateYear(event.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="Any year" aria-label="Filter first air year" /></label>
          <label className="sort-control">Decade <select value={decade} disabled={Boolean(year)} onChange={(event) => updateDecade(event.target.value)}>{[["", "Any decade"], ...decades].map(([value, label]) => <option value={value} key={value || "all"}>{label}</option>)}</select></label>
          <label className="sort-control">Language <select value={language} onChange={(event) => updateParam("language", event.target.value)}>{languages.map(([value, label]) => <option key={value || "all"} value={value}>{label}</option>)}</select></label>
          <label className="sort-control">Minimum score <select value={rating} onChange={(event) => updateParam("rating", event.target.value)}><option value="">Any score</option><option value="6">6+</option><option value="7">7+</option><option value="8">8+</option><option value="8.5">8.5+</option></select></label>
          <label className="sort-control">Series status <select value={status} onChange={(event) => updateParam("status", event.target.value)}><option value="">Any status</option><option value="Returning Series">Returning</option><option value="In Production">In production</option><option value="Ended">Ended</option></select></label>
          <label className="sort-control">Episode length <select value={runtime} onChange={(event) => updateParam("runtime", event.target.value)}><option value="">Any length</option><option value="short">Under 30 min</option><option value="medium">30–59 min</option><option value="long">60+ min</option></select></label>
          <label className="sort-control">Minimum votes <select value={votes} onChange={(event) => updateParam("votes", event.target.value)}><option value="">Any number</option><option value="1000">1,000+</option><option value="5000">5,000+</option><option value="10000">10,000+</option></select></label>
          <button className="filter-reset" type="button" onClick={clearFilters}><RotateCcw size={14} /> Clear{activeFilterCount ? ` (${activeFilterCount})` : ""}</button>
        </div>
      </>}
      </aside>

      <div className="series-results-content"><div className="series-results-heading"><div><p className="eyebrow">{view === "airing_today" ? "FRESH EPISODES" : view === "on_tv" ? "STORIES STILL UNFOLDING" : view === "top_rated" ? "COMMUNITY FAVORITES" : "THE SERIES SHELF"}</p><h2>{query ? `Results for “${query}”` : views.find(([value]) => value === view)?.[1] || "Popular series"}</h2></div><p>{Number(feed.data?.total_results || 0).toLocaleString()} titles</p></div>

      <p className="series-data-note">{feed.data?.__demo ? "Showing a small sample catalog. Add a catalog access token to load more series." : "Use decade and year filters to explore more series across different time periods."}</p>
      {feed.loading ? <LoadingGrid count={15} /> : feed.error ? <ErrorState message={feed.error} onRetry={feed.retry} /> : results.length ? <><MovieGrid movies={results} mediaType="series" /><Pagination page={page} totalPages={feed.data?.total_pages} onChange={setPage} /></> : <EmptyState title="No series match this mix" copy="Try a different title or clear a filter to widen your search." />}
      </div></div>
    </section>
  </main>;
}
