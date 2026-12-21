import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowRight, BrainCircuit, BookmarkPlus, Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext";
import { REGION_OPTIONS } from "../context/AppContext";

export default function RecommendationsPage() {
  const { ratings, watchlist, watched, preferences } = useApp();
  const regionLabel = REGION_OPTIONS.find(([code]) => code === preferences.region)?.[1] || preferences.region;
  useEffect(() => { document.title = "For you | Movzen"; }, []);

  return <main className="page-main recommendations-page">
    <section className="page-heading compact-heading">
      <p className="eyebrow"><Sparkles size={14} /> YOUR MOVZEN</p>
      <h1>A better kind<br /><em>of movie night.</em></h1>
      <p>Your personal picks will come from the Movzen recommendation model.</p>
    </section>
    <section className="model-empty-state" aria-labelledby="model-empty-title">
      <span className="model-empty-icon"><BrainCircuit size={23} /></span>
      <p className="eyebrow">PERSONALIZED FOR YOU</p>
      <h2 id="model-empty-title">Your recommendation model is not connected yet.</h2>
      <p>When your ML model is connected, this space will show its movie picks. Movzen will not fill it with generic recommendations.</p>
      <div className="model-empty-actions">
        <Link className="button button-primary" to="/discover">Explore the catalog <ArrowRight size={15} /></Link>
        <Link className="button button-glass" to="/watchlist"><BookmarkPlus size={15} />Open your watchlist</Link>
      </div>
    </section>
    <section className="model-library-summary" aria-label="Your movie activity">
      <p className="eyebrow">YOUR MOVIE ACTIVITY</p>
      <div><span><strong>{watchlist.length}</strong> saved to watchlist</span><span><strong>{watched.length}</strong> marked watched</span><span><strong>{Object.keys(ratings).length}</strong> ratings</span></div>
      <p>Your selected region is {regionLabel}. Your movie browsing and streaming availability use this choice; the future recommendation model can use it once connected.</p>
    </section>
  </main>;
}
