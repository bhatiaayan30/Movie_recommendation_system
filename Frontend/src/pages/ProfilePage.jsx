import { useEffect, useState } from "react";
import { Camera, Check, Settings2, UserRound } from "lucide-react";
import MovieGrid, { EmptyState } from "../components/MovieGrid";
import { FONT_OPTIONS, useApp } from "../context/AppContext";

export default function ProfilePage() {
  const { profile, signedIn, saveProfile, appearance, updateAppearance, ratings, watched } = useApp();
  const [form, setForm] = useState({ name: profile?.name || "", phone: profile?.phone || "", email: profile?.email || "" });
  const [photo, setPhoto] = useState(profile?.photo || "");
  const [message, setMessage] = useState("");
  useEffect(() => { document.title = "Your profile & settings — Movzen"; }, []);
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const choosePhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setMessage("Choose a JPG, PNG, or WebP photo under 2 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result || ""));
    reader.onerror = () => setMessage("That photo couldn’t be opened. Please try another.");
    reader.readAsDataURL(file);
  };
  const submit = (event) => {
    event.preventDefault();
    saveProfile({ ...form, photo });
    setMessage("Your Movzen profile is saved on this device.");
  };
  const ratedMovies = Object.values(ratings).map((item) => item.movie);
  const displayName = profile?.name || "Your profile";

  return <main className="page-main profile-page">
    <section className="page-heading compact-heading"><p className="eyebrow"><UserRound size={14} /> YOUR MOVZEN</p><h1>Make it<br /><em>feel like yours.</em></h1><p>Personalize your profile and tune the way you discover movies.</p></section>
    <div className="profile-layout">
      <section className="profile-panel">
        <div className="panel-heading"><div><p className="eyebrow">YOUR ACCOUNT</p><h2>{signedIn ? displayName : "Set up your profile"}</h2></div><span className="profile-status">{signedIn ? "SIGNED IN" : "GUEST"}</span></div>
        <form className="account-form" onSubmit={submit}>
          <label className="photo-upload" htmlFor="account-photo"><span className="photo-preview">{photo ? <img src={photo} alt="Your profile" /> : <UserRound size={22} />}</span><span><strong><Camera size={14} /> Add a profile photo</strong><small>JPG, PNG, or WebP · max 2 MB</small></span><input id="account-photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={choosePhoto} /></label>
          <label>Full name <em>*</em><input required name="name" autoComplete="name" maxLength={80} value={form.name} onChange={update} /></label>
          <label>Phone number <em>*</em><input required name="phone" type="tel" autoComplete="tel" inputMode="tel" pattern="[+0-9() .-]{7,20}" title="Enter a valid phone number" value={form.phone} onChange={update} /></label>
          <label>Email address <em>*</em><input required name="email" type="email" autoComplete="email" maxLength={254} value={form.email} onChange={update} /></label>
          <button className="button button-primary" type="submit"><Check size={15} />{signedIn ? "Save profile" : "Create profile & sign in"}</button>
          {message && <p className="form-message" role="status">{message}</p>}
        </form>
        <p className="privacy-note">This preview stores profile details in your browser. Connect the Django account service before using it for real authentication.</p>
      </section>
      <section className="profile-panel settings-panel">
        <div className="panel-heading"><div><p className="eyebrow">PERSONALIZATION</p><h2>Set the scene</h2></div><Settings2 size={19} /></div>
        <div className="settings-control"><label htmlFor="theme-setting">Theme</label><select id="theme-setting" value={appearance.theme} onChange={(event) => updateAppearance(event.target.value === "light" ? { theme: "light", accent: "#42634b", background: "#f5f4f0", surface: "#ffffff" } : { theme: "dark", accent: "#c7f36b", background: "#10120f", surface: "#1a1d19" })}><option value="dark">Dark cinema</option><option value="light">Light studio</option></select></div>
        <div className="settings-control"><label htmlFor="font-setting">Font style <small>20 styles to choose from</small></label><select id="font-setting" value={appearance.font} onChange={(event) => updateAppearance({ font: event.target.value })}>{FONT_OPTIONS.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></div>
        <div className="color-settings">
          <label htmlFor="accent-setting"><span>Accent color</span><input id="accent-setting" type="color" value={appearance.accent} onChange={(event) => updateAppearance({ accent: event.target.value })} /></label>
          <label htmlFor="background-setting"><span>Page background</span><input id="background-setting" type="color" value={appearance.background} onChange={(event) => updateAppearance({ background: event.target.value })} /></label>
          <label htmlFor="surface-setting"><span>Cards and panels</span><input id="surface-setting" type="color" value={appearance.surface} onChange={(event) => updateAppearance({ surface: event.target.value })} /></label>
        </div>
        <button className="quiet-button reset-preferences" type="button" onClick={() => updateAppearance({ theme: "dark", accent: "#c7f36b", background: "#10120f", surface: "#1a1d19", font: "system" })}>Reset appearance</button>
      </section>
    </div>
    <section className="content-section history-section"><div className="section-heading"><div><p className="eyebrow">YOUR RATINGS</p><h2>Rated films <span className="count-badge">{ratedMovies.length}</span></h2></div></div>{ratedMovies.length ? <MovieGrid movies={ratedMovies} compact /> : <EmptyState title="Your rating history starts here" copy="Open a movie and leave a rating to keep track of your favorites." />}</section>
    <section className="content-section history-section"><div className="section-heading"><div><p className="eyebrow">WATCH HISTORY</p><h2>Recently watched <span className="count-badge">{watched.length}</span></h2></div></div>{watched.length ? <MovieGrid movies={watched} compact /> : <EmptyState title="A fresh start" copy="Mark a film as watched from its details to build your history." />}</section>
  </main>;
}
