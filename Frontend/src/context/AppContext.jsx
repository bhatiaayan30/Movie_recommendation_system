import { createContext, useContext, useEffect, useMemo, useState } from "react";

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

export function AppProvider({ children }) {
  const [watchlist, setWatchlist] = useState(() => read("movezen-watchlist", []));
  const [watched, setWatched] = useState(() => read("movezen-watched", []));
  const [ratings, setRatings] = useState(() => read("movezen-ratings", {}));
  const [profile, setProfile] = useState(() => read("movezen-profile", null));
  const [signedIn, setSignedIn] = useState(() => read("movezen-signed-in", false));
  const [appearance, setAppearance] = useState(() => ({
    ...DEFAULT_APPEARANCE,
    ...read("movezen-appearance", {}),
  }));

  useEffect(() => persist("movezen-watchlist", watchlist), [watchlist]);
  useEffect(() => persist("movezen-watched", watched), [watched]);
  useEffect(() => persist("movezen-ratings", ratings), [ratings]);
  useEffect(() => persist("movezen-profile", profile), [profile]);
  useEffect(() => persist("movezen-signed-in", signedIn), [signedIn]);
  useEffect(() => persist("movezen-appearance", appearance), [appearance]);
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
        : [movie, ...current],
    );
  };
  const saveRating = (movie, rating) => {
    setRatings((current) => {
      const next = { ...current };
      if (rating) next[String(movie.id)] = { movie, rating, updatedAt: Date.now() };
      else delete next[String(movie.id)];
      return next;
    });
  };
  const updateAppearance = (patch) => setAppearance((current) => ({ ...current, ...patch }));
  const value = useMemo(
    () => ({
      watchlist,
      watched,
      ratings,
      profile,
      signedIn,
      appearance,
      toggleWatchlist,
      toggleWatched,
      saveRating,
      updateAppearance,
      saveProfile: (nextProfile) => {
        setProfile(nextProfile);
        setSignedIn(true);
      },
      signOut: () => setSignedIn(false),
    }),
    [watchlist, watched, ratings, profile, signedIn, appearance],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
