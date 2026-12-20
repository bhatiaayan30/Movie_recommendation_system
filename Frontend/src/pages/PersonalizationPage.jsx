import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import AppearanceSettingsPanel from "../components/AppearanceSettingsPanel";

export default function PersonalizationPage() {
  useEffect(() => { document.title = "Personalization | Movzen"; }, []);

  return <main className="page-main personalization-page">
    <Link className="back-link" to="/settings"><ArrowLeft size={14} /> Back to settings</Link>
    <section className="personalization-hero">
      <span className="personalization-orbit orbit-one" aria-hidden="true" />
      <span className="personalization-orbit orbit-two" aria-hidden="true" />
      <p className="eyebrow"><Sparkles size={14} /> YOUR MOVZEN, YOUR MOOD</p>
      <h1>Set the scene.<br /><em>Make it yours.</em></h1>
      <p>Pick a look that makes every movie night feel like your own.</p>
      <span className="personalization-note"><Sparkles size={13} /> Changes preview instantly and save on this device.</span>
    </section>
    <div className="personalization-layout">
      <AppearanceSettingsPanel />
      <aside className="personalization-side-note"><span className="personalization-side-icon"><Sparkles size={18} /></span><p className="eyebrow">A SMALL TOUCH, A NEW FEEL</p><h2>Your space should feel like the stories you love.</h2><p>Change your palette or type any time. Your watchlist and movie activity stay as they are.</p><Link className="text-link" to="/settings">More account settings <ArrowRight size={14} /></Link></aside>
    </div>
  </main>;
}
