import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, CircleUserRound, Clapperboard, LogOut, Settings2, SlidersHorizontal, Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext";

const regions = [["IN", "India"], ["US", "United States"], ["GB", "United Kingdom"], ["CA", "Canada"], ["AU", "Australia"]];

export default function SettingsPage() {
  const { profile, signedIn, signOut, preferences, updatePreferences, watchlist, watched, ratings } = useApp();
  useEffect(() => { document.title = "Settings | Movzen"; }, []);

  return <main className="page-main settings-page">
    <section className="page-heading compact-heading">
      <p className="eyebrow"><Settings2 size={14} /> YOUR MOVZEN</p>
      <h1>Set the scene.<br /><em>Make it yours.</em></h1>
      <p>Manage your account, discovery preferences, and the way Movzen looks.</p>
    </section>

    <div className="settings-page-panel">
      <section className="profile-panel settings-account-panel" id="account">
        <div className="panel-heading">
          <div><p className="eyebrow">ACCOUNT</p><h2>{signedIn ? profile?.name || "Your account" : "Your Movzen account"}</h2></div>
          <span className={signedIn ? "account-state is-signed-in" : "account-state"}>{signedIn ? "SIGNED IN" : "GUEST"}</span>
        </div>
        <div className="settings-account-details">
          <div><span>Email address</span><strong>{profile?.email || "Not added yet"}</strong></div>
          <div><span>Phone number</span><strong>{profile?.phone || "Not added yet"}</strong></div>
        </div>
        <div className="settings-account-actions">
          <Link className="button button-primary" to="/profile"><CircleUserRound size={15} />Edit profile</Link>
          {signedIn ? <button className="quiet-button settings-logout" type="button" onClick={signOut}><LogOut size={15} />Log out</button> : <Link className="quiet-button settings-logout" to="/signin"><ArrowRight size={15} />Sign in or create profile</Link>}
        </div>
        <p className="privacy-note">This local preview saves account details in this browser. Secure sign-in, account recovery, and cross-device sync need a backend account service.</p>
      </section>

      <section className="profile-panel settings-discovery-panel" id="discovery">
        <div className="panel-heading"><div><p className="eyebrow">DISCOVERY</p><h2>Make browsing feel local</h2></div><Clapperboard size={19} /></div>
        <div className="settings-control">
          <label htmlFor="default-region">Streaming region <small>Used for availability details on movie pages</small></label>
          <select id="default-region" value={preferences.region} onChange={(event) => updatePreferences({ region: event.target.value })}>{regions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select>
        </div>
        <label className="settings-toggle" htmlFor="reduce-motion">
          <span><strong>Reduce motion</strong><small>Use shorter transitions and disable decorative movement</small></span>
          <input id="reduce-motion" type="checkbox" checked={preferences.reduceMotion} onChange={(event) => updatePreferences({ reduceMotion: event.target.checked })} />
          <span className="toggle-track" aria-hidden="true"><span /></span>
        </label>
        <p className="privacy-note" role="status"><Check size={12} /> Your preferences save automatically on this device.</p>
      </section>

      <Link className="settings-personalization-link" to="/personalization"><span className="settings-personalization-icon"><Sparkles size={20} /></span><span><small>PERSONALIZATION</small><strong>Make Movzen feel like yours</strong><em>Theme, colors, and typography</em></span><ArrowRight size={17} /></Link>

      <section className="profile-panel settings-activity-panel">
        <div className="panel-heading"><div><p className="eyebrow">YOUR LIBRARY</p><h2>Movie activity</h2></div><SlidersHorizontal size={19} /></div>
        <div className="settings-activity-stats">
          <Link to="/watchlist"><strong>{watchlist.length}</strong><span>Watchlist titles</span><ArrowRight size={14} /></Link>
          <Link to="/profile"><strong>{watched.length}</strong><span>Watched titles</span><ArrowRight size={14} /></Link>
          <Link to="/profile"><strong>{Object.keys(ratings).length}</strong><span>Your ratings</span><ArrowRight size={14} /></Link>
        </div>
        <p className="privacy-note">Your watchlist, ratings, and watched titles currently stay in this browser. Account sync and email reminders are not connected yet.</p>
      </section>
    </div>
  </main>;
}
