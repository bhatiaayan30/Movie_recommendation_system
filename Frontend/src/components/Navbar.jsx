import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { Clapperboard, Compass, Film, Heart, LogOut, Menu, Search, Settings2, Sparkles, Tv, UserRound, X } from "lucide-react";
import MovzenLogo from "./MovzenLogo";
import { useApp } from "../context/AppContext";

const links = [
  { to: "/", label: "Home", icon: Clapperboard, end: true },
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/movies", label: "Movies", icon: Film },
  { to: "/series", label: "Series", icon: Tv },
  { to: "/recommendations", label: "For you", icon: Sparkles },
  { to: "/watchlist", label: "Watchlist", icon: Heart },
];

export default function Navbar() {
  const { profile, signedIn, signOut } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [searchError, setSearchError] = useState("");
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const accountRef = useRef(null);
  const accountButtonRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const closeMenus = () => {
    setMobileOpen(false);
    setSearchOpen(false);
    setAccountOpen(false);
    setSearchError("");
  };

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const closeOnOutside = (event) => {
      if (!searchRef.current?.contains(event.target)) {
        setSearchOpen(false);
        setSearchError("");
      }
      if (!accountRef.current?.contains(event.target)) setAccountOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      setSearchOpen(false);
      setSearchError("");
      setMobileOpen(false);
      if (accountOpen) {
        setAccountOpen(false);
        accountButtonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [accountOpen]);

  const submitSearch = (event) => {
    event.preventDefault();
    if (!searchOpen) {
      setSearchOpen(true);
      return;
    }
    const query = searchValue.trim();
    if (query.length < 2) {
      if (query) setSearchError("Enter at least two characters.");
      else setSearchOpen(false);
      return;
    }
    navigate("/movies?query=" + encodeURIComponent(query));
    setSearchValue("");
    setSearchError("");
    setSearchOpen(false);
  };

  const handleSignOut = () => {
    signOut();
    setAccountOpen(false);
  };

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link className="brand" to="/" onClick={closeMenus} aria-label="Movzen home">
          <MovzenLogo />
          <span>movzen<span className="brand-period">.</span></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} onClick={closeMenus} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="header-tools">
          <form ref={searchRef} className={searchOpen ? "header-search expanded" : "header-search"} role="search" onSubmit={submitSearch}>
            <input ref={searchInputRef} type="search" value={searchValue} onChange={(event) => { setSearchValue(event.target.value); setSearchError(""); }} placeholder="Search movies…" aria-label="Search movies" aria-hidden={!searchOpen} tabIndex={searchOpen ? 0 : -1} maxLength={100} />
            <button className="header-search-button" type="submit" aria-label={searchOpen ? "Submit movie search" : "Open movie search"} aria-expanded={searchOpen} title={searchOpen ? "Search movies" : "Open movie search"}><Search size={18} /></button>
            {searchError && <span className="header-search-error" role="status">{searchError}</span>}
          </form>
          <div className="account-menu-wrap" ref={accountRef} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setAccountOpen(false); }}>
            <button ref={accountButtonRef} className={accountOpen ? "account-trigger active" : "account-trigger"} type="button" onClick={() => setAccountOpen((open) => !open)} aria-label={signedIn ? "Open account menu" : "Sign in or open account menu"} aria-expanded={accountOpen} aria-controls="account-navigation" title={signedIn ? profile?.name || "Your account" : "Sign in"}>
              {signedIn && profile?.photo ? <img src={profile.photo} alt="" /> : <UserRound size={18} />}
            </button>
            {accountOpen && <nav id="account-navigation" className="account-popover" aria-label="Account navigation">
              <div className="account-popover-heading">
                <span className="account-avatar-small">{signedIn && profile?.photo ? <img src={profile.photo} alt="" /> : <UserRound size={17} />}</span>
                <span><strong>{signedIn ? profile?.name || "Your account" : "Welcome to Movzen"}</strong><small>{signedIn ? profile?.email || "Your movie night, your way" : "Guest account"}</small></span>
              </div>
              <div className="account-popover-links">
                {!signedIn && <Link to="/signin" onClick={closeMenus}><UserRound size={15} />Sign in / create profile</Link>}
                <Link to="/settings" onClick={closeMenus}><Settings2 size={15} />Settings</Link>
                <Link to="/personalization" onClick={closeMenus}><Sparkles size={15} />Personalization</Link>
                <Link to="/profile" onClick={closeMenus}><UserRound size={15} />Edit profile</Link>
                <Link to="/watchlist" onClick={closeMenus}><Heart size={15} />My watchlist</Link>
              </div>
              {signedIn && <button className="account-logout" type="button" onClick={handleSignOut}><LogOut size={15} />Log out</button>}
            </nav>}
          </div>
          <button className="mobile-menu-toggle" type="button" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mobileOpen} aria-controls="mobile-navigation">
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
          <div className="mobile-nav-top">
            <span>Explore Movzen</span>
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18} /></button>
          </div>
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={closeMenus} className={({ isActive }) => isActive ? "mobile-nav-link active" : "mobile-nav-link"}>
              <Icon size={17} />{label}<span>→</span>
            </NavLink>
          ))}
        </nav>
      )}
      <span className="sr-only" aria-live="polite">{location.pathname}</span>
    </header>
  );
}
