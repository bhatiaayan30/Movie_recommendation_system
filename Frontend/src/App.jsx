import { useEffect } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useSearchParams } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { AppProvider } from "./context/AppContext";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import DiscoverPage from "./pages/DiscoverPage";
import MoviesPage from "./pages/MoviesPage";
import RecommendationsPage from "./pages/RecommendationsPage";
import WatchlistPage from "./pages/WatchlistPage";
import MovieDetailsPage from "./pages/MovieDetailsPage";
import ProfilePage from "./pages/ProfilePage";
import SeriesPage from "./pages/SeriesPage";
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
  return <footer className="site-footer"><Link className="brand" to="/"><MovzenLogo compact /><span>movzen<span className="brand-period">.</span></span></Link><p>Stories worth staying in for.</p><a className="tmdb-attribution" href="https://www.themoviedb.org" target="_blank" rel="noreferrer"><img src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_square_2-d537fb228cf3ded904ef09b136fe3fec72548ebc1fea3fbbd1ad9e36364db38b.svg" alt="TMDB" /><span>Movie data &amp; images by TMDB</span></a><small>This product uses the TMDB API but is not endorsed or certified by TMDB.</small><Link className="footer-top" to="/">Back to top <ArrowUpRight size={14} /></Link></footer>;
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

function RouteContent() {
  const { pathname } = useLocation();
  const isAuthPage = pathname === "/signin" || pathname === "/signup";
  return <><ScrollToTop />{!isAuthPage && <Navbar />}<Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/discover" element={<DiscoverPage />} />
    <Route path="/movies" element={<MoviesPage />} />
    <Route path="/movies/:id" element={<MovieDetailsPage />} />
    <Route path="/series" element={<SeriesPage />} />
    <Route path="/genres" element={<LegacyGenresRedirect />} />
    <Route path="/recommendations" element={<RecommendationGate />} />
    <Route path="/watchlist" element={<WatchlistPage />} />
    <Route path="/search" element={<Navigate to="/movies" replace />} />
    <Route path="/profile" element={<ProfilePage />} />
    <Route path="/settings" element={<SettingsPage />} />
    <Route path="/personalization" element={<PersonalizationPage />} />
    <Route path="/signin" element={<AuthPage mode="signin" />} />
    <Route path="/signup" element={<AuthPage mode="signup" />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>{!isAuthPage && <Footer />}</>;
}

function RouteView() {
  return <BrowserRouter><RouteContent /></BrowserRouter>;
}

export default function App() {
  return <AppProvider><RouteView /></AppProvider>;
}
