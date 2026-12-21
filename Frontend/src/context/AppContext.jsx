import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getAuthSession, signOutFromAccount, updateAccountProfile } from "../api/auth";

const AppContext = createContext(null);
const read = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
};
const persist = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Browsing still works if the browser blocks local storage.
  }
};

export const FONT_OPTIONS = [
  ["system", "Movzen Sans", '"DM Sans", sans-serif'],
  ["manrope", "Manrope", '"Manrope", sans-serif'],
  ["space", "Space Grotesk", '"Space Grotesk", sans-serif'],
  ["playfair", "Playfair Display", '"Playfair Display", serif'],
  ["inter", "Inter", '"Inter", sans-serif'],
  ["roboto", "Roboto", '"Roboto", sans-serif'],
  ["poppins", "Poppins", '"Poppins", sans-serif'],
  ["open-sans", "Open Sans", '"Open Sans", sans-serif'],
  ["lato", "Lato", '"Lato", sans-serif'],
  ["montserrat", "Montserrat", '"Montserrat", sans-serif'],
  ["noto-sans", "Noto Sans", '"Noto Sans", sans-serif'],
  ["roboto-condensed", "Roboto Condensed", '"Roboto Condensed", sans-serif'],
  ["oswald", "Oswald", '"Oswald", sans-serif'],
  ["nunito", "Nunito Sans", '"Nunito Sans", sans-serif'],
  ["raleway", "Raleway", '"Raleway", sans-serif'],
  ["rubik", "Rubik", '"Rubik", sans-serif'],
  ["merriweather", "Merriweather", '"Merriweather", serif'],
  ["work-sans", "Work Sans", '"Work Sans", sans-serif'],
  ["ubuntu", "Ubuntu", '"Ubuntu", sans-serif'],
  ["source-sans", "Source Sans 3", '"Source Sans 3", sans-serif'],
  ["barlow", "Barlow", '"Barlow", sans-serif'],
];

const DEFAULT_APPEARANCE = {
  theme: "dark",
  accent: "#c7f36b",
  background: "#10120f",
  surface: "#1a1d19",
  font: "system",
};

const DEFAULT_PREFERENCES = {
  region: "IN",
  reduceMotion: false,
};
export const REGION_OPTIONS = [
  ["IN", "India"], ["US", "United States"], ["GB", "United Kingdom"],
  ["CA", "Canada"], ["AU", "Australia"], ["BR", "Brazil"],
  ["MX", "Mexico"], ["FR", "France"], ["DE", "Germany"],
  ["ES", "Spain"], ["IT", "Italy"], ["JP", "Japan"],
  ["KR", "South Korea"], ["NL", "Netherlands"], ["NZ", "New Zealand"],
];
const VALID_REGIONS = REGION_OPTIONS.map(([code]) => code);
const normalizePreferences = (value) => {
  const next = { ...DEFAULT_PREFERENCES, ...(value && typeof value === "object" ? value : {}) };
  return {
    region: VALID_REGIONS.includes(next.region) ? next.region : DEFAULT_PREFERENCES.region,
    reduceMotion: Boolean(next.reduceMotion),
  };
};

const normalizeAppearance = (value) => {
  const next = { ...DEFAULT_APPEARANCE, ...(value && typeof value === "object" ? value : {}) };
  const validColor = (color) => typeof color === "string" && /^#[\da-f]{6}$/i.test(color);
  return {
    theme: ["dark", "light"].includes(next.theme) ? next.theme : DEFAULT_APPEARANCE.theme,
    accent: validColor(next.accent) ? next.accent : DEFAULT_APPEARANCE.accent,
    background: validColor(next.background) ? next.background : DEFAULT_APPEARANCE.background,
    surface: validColor(next.surface) ? next.surface : DEFAULT_APPEARANCE.surface,
    font: FONT_OPTIONS.some(([font]) => font === next.font) ? next.font : DEFAULT_APPEARANCE.font,
  };
};

export function AppProvider({ children }) {
  const [watchlist, setWatchlist] = useState(() => read("movezen-watchlist", []));
  const [watched, setWatched] = useState(() => read("movezen-watched", []));
  const [ratings, setRatings] = useState(() => read("movezen-ratings", {}));
  const [profile, setProfile] = useState(() => read("movezen-profile", null));
  const [signedIn, setSignedIn] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [appearance, setAppearance] = useState(() => normalizeAppearance(read("movezen-appearance", {})));
  const [accentHistory, setAccentHistory] = useState(() => {
    const stored = read("movezen-accent-history", [DEFAULT_APPEARANCE.accent]);
    return Array.isArray(stored) ? [...new Set(stored.filter((color) => typeof color === "string" && /^#[\da-f]{6}$/i.test(color)))].slice(0, 5) : [DEFAULT_APPEARANCE.accent];
  });
  const [preferences, setPreferences] = useState(() => normalizePreferences(read("movezen-preferences", {})));

  useEffect(() => persist("movezen-watchlist", watchlist), [watchlist]);
  useEffect(() => persist("movezen-watched", watched), [watched]);
  useEffect(() => persist("movezen-ratings", ratings), [ratings]);
  useEffect(() => persist("movezen-profile", profile), [profile]);
  useEffect(() => persist("movezen-appearance", appearance), [appearance]);
  useEffect(() => persist("movezen-accent-history", accentHistory), [accentHistory]);
  useEffect(() => persist("movezen-preferences", preferences), [preferences]);
  useEffect(() => {
    let active = true;
    getAuthSession().then((session) => {
      if (!active) return;
      setSignedIn(Boolean(session.authenticated));
      setAuthUser(session.user || null);
      if (session.user) setProfile((current) => ({ ...current, name: session.user.name, email: session.user.email, phone: session.user.phone || "" }));
    }).catch(() => {
      if (active) {
        setSignedIn(false);
        setAuthUser(null);
      }
    }).finally(() => { if (active) setAuthReady(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(preferences.reduceMotion);
  }, [preferences.reduceMotion]);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = appearance.theme;
    root.style.setProperty("--accent", appearance.accent);
    root.style.setProperty("--page-bg", appearance.background);
    root.style.setProperty("--panel-bg", appearance.surface);
    root.style.setProperty("--font-ui", FONT_OPTIONS.find((font) => font[0] === appearance.font)?.[2] || FONT_OPTIONS[0][2]);
    const lightCanvas = appearance.theme === "light";
    root.style.setProperty("--ink", lightCanvas ? "#20231c" : "#f4f2ed");
    root.style.setProperty("--muted", lightCanvas ? "#6f7469" : "#9b9d92");
    root.style.setProperty("--line", lightCanvas ? "rgba(22,26,18,.14)" : "rgba(239,243,230,.1)");
    const raised = lightCanvas ? "#efeee9" : "#232720";
    root.style.setProperty("--raised", raised);
    const accentRgb = (appearance.accent.match(/[a-f0-9]{2}/gi) || ["c7", "f3", "6b"]).map((part) => parseInt(part, 16));
    const accentLightness = accentRgb[0] * 0.299 + accentRgb[1] * 0.587 + accentRgb[2] * 0.114;
    root.style.setProperty("--accent-ink", accentLightness > 155 ? "#161b0c" : "#ffffff");
    root.style.colorScheme = appearance.theme;
  }, [appearance]);

  const toggleWatchlist = (movie) => {
    const id = String(movie.id);
    setWatchlist((current) =>
      current.some((item) => String(item.id) === id)
        ? current.filter((item) => String(item.id) !== id)
        : [movie, ...current],
    );
  };
  const toggleWatched = (movie) => {
    const id = String(movie.id);
    setWatched((current) =>
      current.some((item) => String(item.id) === id)
        ? current.filter((item) => String(item.id) !== id)
        : [{ ...movie, watchedAt: Date.now() }, ...current],
    );
  };
  const clearHistory = useCallback(() => setWatched([]), []);
  const saveRating = (movie, rating) => {
    setRatings((current) => {
      const next = { ...current };
      if (rating) next[String(movie.id)] = { movie, rating, updatedAt: Date.now() };
      else delete next[String(movie.id)];
      return next;
    });
  };
  const updateAppearance = (patch) => {
    if (typeof patch.accent === "string" && /^#[\da-f]{6}$/i.test(patch.accent)) {
      setAccentHistory((current) => [patch.accent.toLowerCase(), ...current.filter((color) => color.toLowerCase() !== patch.accent.toLowerCase())].slice(0, 5));
    }
    setAppearance((current) => normalizeAppearance({ ...current, ...patch }));
  };
  const updatePreferences = (patch) => setPreferences((current) => normalizePreferences({ ...current, ...patch }));
  const acceptAuthSession = useCallback((user) => {
    setAuthUser(user);
    setSignedIn(true);
    setProfile((current) => ({ ...current, name: user.name, email: user.email, phone: user.phone || "" }));
  }, []);
  const saveProfile = useCallback(async (nextProfile) => {
    if (!signedIn) {
      setProfile(nextProfile);
      return nextProfile;
    }
    const result = await updateAccountProfile({ name: nextProfile.name, email: nextProfile.email, phone: nextProfile.phone });
    setAuthUser(result.user);
    setProfile((current) => ({ ...current, ...nextProfile, ...result.user }));
    return result.user;
  }, [signedIn]);
  const signOut = useCallback(async () => {
    try { await signOutFromAccount(); } finally {
      setSignedIn(false);
      setAuthUser(null);
    }
  }, []);
  const value = useMemo(
    () => ({
      watchlist,
      watched,
      ratings,
      profile,
      signedIn,
      authUser,
      authReady,
      appearance,
      accentHistory,
      preferences,
      toggleWatchlist,
      toggleWatched,
      clearHistory,
      saveRating,
      updateAppearance,
      updatePreferences,
      acceptAuthSession,
      saveProfile,
      signOut,
    }),
    [watchlist, watched, ratings, profile, signedIn, authUser, authReady, appearance, accentHistory, preferences, acceptAuthSession, saveProfile, signOut, clearHistory],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
