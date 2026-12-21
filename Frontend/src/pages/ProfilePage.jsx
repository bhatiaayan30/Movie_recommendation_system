import { useEffect, useMemo, useState } from "react";
import { Camera, Check, UserRound } from "lucide-react";
import { Link } from "react-router";
import MovieGrid, { EmptyState } from "../components/MovieGrid";
import { useApp } from "../context/AppContext";

export default function ProfilePage() {
  const { profile, signedIn, saveProfile, signOut, ratings, watched } = useApp();
  const [form, setForm] = useState({ name: profile?.name || "", phone: profile?.phone || "", email: profile?.email || "" });
  const [photo, setPhoto] = useState(profile?.photo || "");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => { document.title = "Your profile | Movzen"; }, []);
  useEffect(() => {
    if (!profile) return;
    setForm((current) => ({ ...current, name: profile.name || current.name, phone: profile.phone || current.phone, email: profile.email || current.email }));
    setPhoto(profile.photo || "");
  }, [profile?.name, profile?.phone, profile?.email, profile?.photo]);
  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setMessage("");
  };
  const choosePhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setMessage("Choose a JPG, PNG, or WebP photo under 2 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(String(reader.result || ""));
      setMessage("");
    };
    reader.onerror = () => setMessage("That photo couldn’t be opened. Please try another.");
    reader.readAsDataURL(file);
  };
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await saveProfile({ ...form, photo });
      setMessage(signedIn ? "Your Movzen account profile is saved." : "Your Movzen profile is saved on this device.");
    } catch (error) {
      setMessage(error.message || "Your profile could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };
  const ratedMovies = useMemo(() => Object.values(ratings).map((item) => item.movie), [ratings]);
  const displayName = profile?.name || "Your profile";

  return <main className="page-main profile-page">
    <section className="page-heading compact-heading"><p className="eyebrow"><UserRound size={14} /> YOUR ACCOUNT</p><h1>Your profile.<br /><em>Your movie life.</em></h1><p>Update the details attached to your Movzen profile and keep your movie history close.</p></section>
    <div className="profile-layout profile-edit-layout">
      <section className="profile-panel">
        <div className="panel-heading"><div><p className="eyebrow">YOUR ACCOUNT</p><h2>{signedIn ? displayName : "Set up your profile"}</h2></div><div className="profile-account-actions"><span className="profile-status">{signedIn ? "SIGNED IN" : "GUEST"}</span>{signedIn && <button className="quiet-button profile-signout" type="button" onClick={signOut}>Log out</button>}</div></div>
        <form className="account-form" onSubmit={submit}>
          <label className="photo-upload" htmlFor="account-photo"><span className="photo-preview">{photo ? <img src={photo} alt="Your profile" /> : <UserRound size={22} />}</span><span><strong><Camera size={14} /> Add a profile photo</strong><small>JPG, PNG, or WebP · max 2 MB</small></span><input id="account-photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={choosePhoto} /></label>
          <label>Full name <em>*</em><input required name="name" autoComplete="name" maxLength={80} value={form.name} onChange={update} /></label>
          <label>Phone number <em>*</em><input required name="phone" type="tel" autoComplete="tel" inputMode="tel" pattern="[+0-9() .-]{7,20}" title="Enter a valid phone number" value={form.phone} onChange={update} /></label>
          <label>Email address <em>*</em><input required name="email" type="email" autoComplete="email" maxLength={254} value={form.email} onChange={update} /></label>
          <button className="button button-primary" type="submit" disabled={saving}><Check size={15} />{saving ? "Saving…" : "Save profile"}</button>
          {message && <p className="form-message" role="status">{message}</p>}
        </form>
        <p className="privacy-note">{signedIn ? "Your name, email, and phone save to your Django account. Profile photos stay on this device in this preview." : "Guest profile details and photos stay on this device. Sign in to save your account details with Django."}</p>
      </section>
    </div>
    <div className="profile-page-links"><Link to="/settings">Account settings</Link><Link to="/personalization">Personalization</Link></div>
    <section className="content-section history-section"><div className="section-heading"><div><p className="eyebrow">YOUR RATINGS</p><h2>Rated films <span className="count-badge">{ratedMovies.length}</span></h2></div></div>{ratedMovies.length ? <MovieGrid movies={ratedMovies} compact /> : <EmptyState title="Your rating history starts here" copy="Open a movie and leave a rating to keep track of your favorites." />}</section>
    <section className="content-section history-section"><div className="section-heading"><div><p className="eyebrow">WATCH HISTORY</p><h2>Recently watched <span className="count-badge">{watched.length}</span></h2></div></div>{watched.length ? <MovieGrid movies={watched} compact /> : <EmptyState title="A fresh start" copy="Mark a film as watched from its details to build your history." />}</section>
  </main>;
}
