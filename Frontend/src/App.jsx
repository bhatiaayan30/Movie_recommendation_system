import { useEffect } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from "react-router";
import { ArrowUpRight, Clapperboard } from "lucide-react";
import { AppProvider } from "./context/AppContext";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import DiscoverPage from "./pages/DiscoverPage";
import MoviesPage from "./pages/MoviesPage";
import GenresPage from "./pages/GenresPage";
import RecommendationsPage from "./pages/RecommendationsPage";
import WatchlistPage from "./pages/WatchlistPage";
import SearchPage from "./pages/SearchPage";
import MovieDetailsPage from "./pages/MovieDetailsPage";
import ProfilePage from "./pages/ProfilePage";
import "./styles.css";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);
  return null;
}

function Footer() {
  return <footer className="site-footer"><Link className="brand" to="/"><span className="brand-symbol"><Clapperboard size={16} /></span><span>movzen<span className="brand-period">.</span></span></Link><p>Stories worth staying in for.</p><a className="tmdb-attribution" href="https://www.themoviedb.org" target="_blank" rel="noreferrer"><img src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_square_2-d537fb228cf3ded904ef09b136fe3fec72548ebc1fea3fbbd1ad9e36364db38b.svg" alt="TMDB" /><span>Movie data &amp; images by TMDB</span></a><small>This product uses the TMDB API but is not endorsed or certified by TMDB.</small><Link className="footer-top" to="/">Back to top <ArrowUpRight size={14} /></Link></footer>;
}

function RouteView() {
  return <BrowserRouter><ScrollToTop /><Navbar /><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/discover" element={<DiscoverPage />} />
    <Route path="/movies" element={<MoviesPage />} />
    <Route path="/movies/:id" element={<MovieDetailsPage />} />
    <Route path="/genres" element={<GenresPage />} />
    <Route path="/recommendations" element={<RecommendationsPage />} />
    <Route path="/watchlist" element={<WatchlistPage />} />
    <Route path="/search" element={<SearchPage />} />
    <Route path="/profile" element={<ProfilePage />} />
    <Route path="/signin" element={<ProfilePage />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes><Footer /></BrowserRouter>;
}

export default function App() {
  return <AppProvider><RouteView /></AppProvider>;
}
