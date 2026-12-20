import { useId } from "react";
import { Link } from "react-router";
import { ArrowRight, Settings2 } from "lucide-react";
import { FONT_OPTIONS, useApp } from "../context/AppContext";

const DARK_APPEARANCE = { theme: "dark", accent: "#c7f36b", background: "#10120f", surface: "#1a1d19", font: "system" };
const LIGHT_APPEARANCE = { theme: "light", accent: "#42634b", background: "#f5f4f0", surface: "#ffffff" };

export default function AppearanceSettingsPanel({ showSettingsLink = false }) {
  const id = useId();
  const { appearance, updateAppearance, accentHistory } = useApp();

  return <section className="profile-panel settings-panel">
    <div className="panel-heading"><div><p className="eyebrow">PERSONALIZATION</p><h2>Set the scene</h2></div><Settings2 size={19} /></div>
    <div className="settings-control"><label htmlFor={id + "-theme"}>Theme</label><select id={id + "-theme"} value={appearance.theme} onChange={(event) => updateAppearance(event.target.value === "light" ? LIGHT_APPEARANCE : DARK_APPEARANCE)}><option value="dark">Dark cinema</option><option value="light">Light studio</option></select></div>
    <div className="settings-control"><label htmlFor={id + "-font"}>Font style <small>{FONT_OPTIONS.length - 1} styles to choose from</small></label><select id={id + "-font"} value={appearance.font} onChange={(event) => updateAppearance({ font: event.target.value })}>{FONT_OPTIONS.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></div>
    <div className="color-settings">
      <label htmlFor={id + "-accent"}><span>Accent color</span><input id={id + "-accent"} type="color" value={appearance.accent} onChange={(event) => updateAppearance({ accent: event.target.value })} /></label>
      <div className="accent-history"><span>Recent colors <small>Up to five choices</small></span><div>{accentHistory.map((color) => <button key={color} className={color.toLowerCase() === appearance.accent.toLowerCase() ? "accent-history-swatch selected" : "accent-history-swatch"} type="button" style={{ "--swatch": color }} onClick={() => updateAppearance({ accent: color })} aria-label={"Use accent color " + color} aria-pressed={color.toLowerCase() === appearance.accent.toLowerCase()} title={color} />)}</div></div>
      <label htmlFor={id + "-background"}><span>Page background</span><input id={id + "-background"} type="color" value={appearance.background} onChange={(event) => updateAppearance({ background: event.target.value })} /></label>
      <label htmlFor={id + "-surface"}><span>Cards and panels</span><input id={id + "-surface"} type="color" value={appearance.surface} onChange={(event) => updateAppearance({ surface: event.target.value })} /></label>
    </div>
    <button className="quiet-button reset-preferences" type="button" onClick={() => updateAppearance(DARK_APPEARANCE)}>Reset appearance</button>
    <p className="privacy-note" role="status">Appearance changes save automatically on this device.</p>
    {showSettingsLink && <Link className="text-link settings-manage-link" to="/settings">Manage all settings <ArrowRight size={14} /></Link>}
  </section>;
}
