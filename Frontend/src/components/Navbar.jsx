import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Clapperboard, Compass, Film, Heart, Menu, Search, Sparkles, UserRound, X, Layers3, LogOut, Settings2 } from "lucide-react";
import { FONT_OPTIONS, useApp } from "../context/AppContext";

const links = [
  { to: "/", label: "Home", icon: Clapperboard, end: true },
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/movies", label: "Movies", icon: Film },
  { to: "/genres", label: "Genres", icon: Layers3 },
  { to: "/recommendations", label: "Recommendations", icon: Sparkles },
  { to: "/watchlist", label: "Watchlist", icon: Heart },
  { to: "/search", label: "Search", icon: Search },
  { to: "/profile", label: "User Profile", icon: UserRound },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const { profile, signedIn, signOut, appearance, updateAppearance } = useApp();
  const location = useLocation();
  const closeMenus = () => {
    setMobileOpen(false);
    setProfileOpen(false);
  };
  useEffect(() => {
    const closeOnOutside = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) setProfileOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link className="brand" to="/" onClick={closeMenus} aria-label="Movzen home">
          <span className="brand-symbol"><Clapperboard size={19} strokeWidth={2.4} /></span>
          <span>movzen<span className="brand-period">.</span></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="header-tools">
          <Link className="search-shortcut" to="/search" aria-label="Search movies"><Search size={18} /></Link>
          <Link className="search-shortcut settings-shortcut" to="/profile" aria-label="Personalization settings"><Settings2 size={17} /></Link>
          <div className="profile-menu-wrap" ref={profileMenuRef}>
            <button className="profile-trigger" type="button" onClick={() => setProfileOpen((open) => !open)} aria-label="Open user profile menu" aria-expanded={profileOpen}>
              {profile?.photo ? <img src={profile.photo} alt="" /> : <span>{signedIn ? (profile?.name || "M").charAt(0).toUpperCase() : <UserRound size={17} />}</span>}
            </button>
            {profileOpen && (
              <div className="profile-popover">
                <div className="profile-popover-user">
                  <strong>{signedIn ? profile?.name : "Your Movzen"}</strong>
                  <span>{signedIn ? profile?.email : "Sign in to tune your picks"}</span>
                </div>
                <Link to={signedIn ? "/profile" : "/signin"} onClick={closeMenus}>{signedIn ? "Profile & settings" : "Sign in / create profile"}</Link>
                <label className="popover-font" htmlFor="quick-font-select">
                  <span>Font style</span>
                  <select id="quick-font-select" value={appearance.font} onChange={(event) => updateAppearance({ font: event.target.value })}>
                    {FONT_OPTIONS.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                  </select>
                </label>
                <Link to="/watchlist" onClick={closeMenus}>My watchlist</Link>
                {signedIn && <button type="button" onClick={() => { signOut(); setProfileOpen(false); }}> <LogOut size={15} /> Log out</button>}
              </div>
            )}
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
