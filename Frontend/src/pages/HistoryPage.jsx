import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Clock3, Trash2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import MovieGrid, { EmptyState } from "../components/MovieGrid";

export default function HistoryPage() {
  const { watched, clearHistory } = useApp();
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => { document.title = "History | Movzen"; }, []);
  useEffect(() => {
    if (!confirmClear) return undefined;
    const closeOnEscape = (event) => { if (event.key === "Escape") setConfirmClear(false); };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [confirmClear]);

  const handleClear = () => {
    clearHistory();
    setConfirmClear(false);
  };

  return <main className="page-main history-page">
    <section className="page-heading compact-heading">
      <p className="eyebrow"><Clock3 size={14} /> YOUR MOVIE HISTORY</p>
      <h1>Every story<br /><em>you’ve spent time in.</em></h1>
      <p>Pick up where you left off and revisit the films you marked watched.</p>
    </section>
    <section className="content-section history-content" aria-label="Watched movie history">
      <div className="history-toolbar">
        <div><p className="eyebrow">RECENTLY WATCHED</p><h2>History <span className="count-badge">{watched.length}</span></h2></div>
        {watched.length > 0 && <button className="quiet-button history-clear-button" type="button" onClick={() => setConfirmClear(true)}><Trash2 size={14} />Clear history</button>}
      </div>
      {watched.length ? <MovieGrid movies={watched} /> : <div className="empty-watchlist"><EmptyState title="Your history is still a blank reel" copy="Mark a film as watched from its details page and it’ll be saved here on this device." /><Link className="button button-primary" to="/movies">Browse movies <ArrowRight size={15} /></Link></div>}
    </section>
    {confirmClear && <div className="history-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmClear(false); }}>
      <section className="history-clear-dialog" role="alertdialog" aria-modal="true" aria-labelledby="clear-history-title" aria-describedby="clear-history-copy">
        <span className="history-dialog-icon"><Trash2 size={18} /></span>
        <p className="eyebrow">CLEAR WATCH HISTORY</p>
        <h2 id="clear-history-title">Clear this history?</h2>
        <p id="clear-history-copy">Your watched movie list will be removed from this device. Your watchlist and ratings will stay as they are.</p>
        <div><button className="quiet-button" type="button" onClick={() => setConfirmClear(false)}>Keep history</button><button className="button button-primary" type="button" onClick={handleClear}>Clear history</button></div>
      </section>
    </div>}
  </main>;
}
