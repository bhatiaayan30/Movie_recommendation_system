import { useEffect, useRef, useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useSearchParams } from "react-router";
import { ArrowRight, ArrowUp, Clock3, UserPlus, UserRound, X } from "lucide-react";
import { AppProvider } from "./context/AppContext";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import DiscoverPage from "./pages/DiscoverPage";
import MoviesPage from "./pages/MoviesPage";
import RecommendationsPage from "./pages/RecommendationsPage";
import WatchlistPage from "./pages/WatchlistPage";
import HistoryPage from "./pages/HistoryPage";
import PaymentsPage from "./pages/PaymentsPage";
import MovieDetailsPage from "./pages/MovieDetailsPage";
import ProfilePage from "./pages/ProfilePage";
import SeriesPage from "./pages/SeriesPage";
import SeriesDetailsPage from "./pages/SeriesDetailsPage";
import SettingsPage from "./pages/SettingsPage";
import PersonalizationPage from "./pages/PersonalizationPage";
import AuthPage from "./pages/AuthPage";
import MovzenLogo from "./components/MovzenLogo";
import { useApp } from "./context/AppContext";
import "./styles.css";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const behavior = document.documentElement.dataset.reduceMotion === "true" ? "auto" : "smooth";
    if (hash) {
      requestAnimationFrame(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior }));
    } else {
      window.scrollTo({ top: 0, behavior });
    }
  }, [pathname, hash]);
  return null;
}

function Footer() {
  const scrollToTop = () => {
    const behavior = document.documentElement.dataset.reduceMotion === "true" ? "auto" : "smooth";
    window.scrollTo({ top: 0, behavior });
  };
  return <footer className="site-footer"><Link className="brand" to="/"><MovzenLogo compact /><span>movzen<span className="brand-period">.</span></span></Link><p>Stories worth staying in for.</p><a className="tmdb-attribution" href="https://www.themoviedb.org" target="_blank" rel="noreferrer"><img src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_square_2-d537fb228cf3ded904ef09b136fe3fec72548ebc1fea3fbbd1ad9e36364db38b.svg" alt="TMDB" /><span>Movie data &amp; images by TMDB</span></a><small>This product uses the TMDB API but is not endorsed or certified by TMDB.</small><button className="footer-top" type="button" onClick={scrollToTop} aria-label="Scroll to top"><ArrowUp size={16} strokeWidth={1.8} /></button></footer>;
}

function LegacyGenresRedirect() {
  const [params] = useSearchParams();
  const genre = params.get("genre");
  return <Navigate to={genre ? "/movies?genre=" + encodeURIComponent(genre) : "/movies"} replace />;
}

function RecommendationGate() {
  const { signedIn, authReady } = useApp();
  const location = useLocation();
  if (!authReady) return <main className="auth-check"><span className="auth-check-spinner" /><p>Checking your Movzen account…</p></main>;
  if (!signedIn) return <Navigate to={"/signin?next=" + encodeURIComponent(location.pathname + location.search)} replace />;
  return <RecommendationsPage />;
}

function GuestAccountPrompt({ enabled, destination }) {
  const { signedIn, authReady } = useApp();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!enabled || !authReady || signedIn) {
      setOpen(false);
      return undefined;
    }
    try { if (sessionStorage.getItem("movzen-guest-prompt-shown") === "true") return undefined; } catch { /* The prompt still works when storage is unavailable. */ }
    const timer = window.setTimeout(() => {
      try { sessionStorage.setItem("movzen-guest-prompt-shown", "true"); } catch { /* Keep the current session usable. */ }
      setOpen(true);
    }, 180_000);
    return () => window.clearTimeout(timer);
  }, [enabled, authReady, signedIn]);

  useEffect(() => {
    if (!open) return undefined;
    dialogRef.current?.focus();
    const closeOnEscape = (event) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  if (!open) return null;
  const next = encodeURIComponent(destination || "/");
  return <div className="guest-prompt-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
    <section ref={dialogRef} className="guest-prompt-dialog" role="dialog" aria-modal="true" aria-labelledby="guest-prompt-title" aria-describedby="guest-prompt-copy" tabIndex={-1}>
      <button className="guest-prompt-close" type="button" onClick={() => setOpen(false)} aria-label="Continue browsing as a guest"><X size={17} /></button>
      <span className="guest-prompt-icon"><Clock3 size={19} /></span>
      <p className="eyebrow">KEEP YOUR MOVIE NIGHT CLOSE</p>
      <h2 id="guest-prompt-title">Make your Movzen account yours.</h2>
      <p id="guest-prompt-copy">Sign in to keep your watchlist, history, and movie ratings together across visits.</p>
      <div className="guest-prompt-actions"><Link className="button button-primary" to={"/signup?next=" + next} onClick={() => setOpen(false)}><UserPlus size={15} />Create account</Link><Link className="button button-glass" to={"/signin?next=" + next} onClick={() => setOpen(false)}><UserRound size={15} />Sign in <ArrowRight size={14} /></Link></div>
      <button className="guest-prompt-later" type="button" onClick={() => setOpen(false)}>Continue as a guest</button>
    </section>
  </div>;
}

function RouteContent() {
  const location = useLocation();
  const { pathname } = location;
  const isAuthPage = pathname === "/signin" || pathname === "/signup";
  return <><ScrollToTop />{!isAuthPage && <Navbar />}<Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/discover" element={<DiscoverPage />} />
    <Route path="/movies" element={<MoviesPage />} />
    <Route path="/movies/:id" element={<MovieDetailsPage />} />
    <Route path="/series" element={<SeriesPage />} />
    <Route path="/series/:id" element={<SeriesDetailsPage />} />
    <Route path="/genres" element={<LegacyGenresRedirect />} />
    <Route path="/recommendations" element={<RecommendationGate />} />
    <Route path="/watchlist" element={<WatchlistPage />} />
    <Route path="/history" element={<HistoryPage />} />
    <Route path="/payments" element={<PaymentsPage />} />
    <Route path="/search" element={<Navigate to="/movies" replace />} />
    <Route path="/profile" element={<ProfilePage />} />
    <Route path="/settings" element={<SettingsPage />} />
    <Route path="/personalization" element={<PersonalizationPage />} />
    <Route path="/signin" element={<AuthPage mode="signin" />} />
    <Route path="/signup" element={<AuthPage mode="signup" />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>{!isAuthPage && <><Footer /><GuestAccountPrompt enabled destination={pathname + location.search} /></>}</>;
}

function RouteView() {
  return <BrowserRouter><RouteContent /></BrowserRouter>;
}

export default function App() {
  return <AppProvider><RouteView /></AppProvider>;
}
