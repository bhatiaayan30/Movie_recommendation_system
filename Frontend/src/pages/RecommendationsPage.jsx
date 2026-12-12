import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, RefreshCw, Sparkles } from "lucide-react";
import useApi from "../hooks/useApi";
import { useApp } from "../context/AppContext";
import MovieGrid, { EmptyState, ErrorState, LoadingGrid } from "../components/MovieGrid";

export default function RecommendationsPage() {
  const { watchlist, ratings, watched } = useApp();
  const [page, setPage] = useState(1);
  const seeds = [
    ...Object.values(ratings).sort((a, b) => b.updatedAt - a.updatedAt).map((entry) => entry.movie),
    ...watched,
    ...watchlist,
  ];
  const uniqueSeeds = [...new Map(seeds.map((movie) => [String(movie.id), movie])).values()];
  const seed = uniqueSeeds[0];
  const similar = useApi(seed ? "/movies/" + seed.id + "/similar/?page=" + page : null);
  const popular = useApi(seed ? null : "/movies/popular/");
  const excluded = new Set(uniqueSeeds.map((movie) => String(movie.id)));
  const picks = (similar.data?.results || []).filter((movie) => !excluded.has(String(movie.id)));
  const fallback = (popular.data?.results || []).slice(0, 10);

  return <main className="page-main">
    <section className="page-heading compact-heading"><p className="eyebrow"><Sparkles size={14} /> LITTLE DETAILS, BETTER PICKS</p><h1>Made for<br /><em>your kind of night.</em></h1><p>As you save, rate, and watch films, Movzen uses your taste to help your next pick feel like yours.</p></section>
    {seed ? <section className="content-section"><div className="recommendation-explainer"><span className="taste-mark"><Sparkles size={19} /></span><div><p className="eyebrow">BECAUSE YOU SAVED OR RATED</p><h2>{seed.title}</h2></div><Link to={"/movies/" + seed.id} className="text-link">Open film <ArrowRight size={15} /></Link><button className="refresh-picks" type="button" onClick={() => setPage((current) => current >= (similar.data?.total_pages || 2) ? 1 : current + 1)} aria-label="Refresh recommendations"><RefreshCw size={15} /></button></div>
      {similar.loading ? <LoadingGrid /> : similar.error ? <ErrorState message={similar.error} onRetry={similar.retry} /> : picks.length ? <MovieGrid movies={picks} /> : <EmptyState title="More picks are on the way" copy="Try saving another film so we can build a wider set of recommendations." />}
    </section> : <section className="content-section"><div className="recommendation-empty"><EmptyState title="Let’s learn what you love" copy="Save or rate a film and Movzen will start with similar stories. Until then, here are a few popular places to start." /><Link className="button button-primary" to="/discover">Explore films <ArrowRight size={15} /></Link></div>{popular.loading ? <LoadingGrid /> : popular.error ? <ErrorState message={popular.error} onRetry={popular.retry} /> : fallback.length ? <MovieGrid movies={fallback} /> : <EmptyState title="No picks available" copy="Check back soon and Movzen will try again." />}</section>}
  </main>;
}
