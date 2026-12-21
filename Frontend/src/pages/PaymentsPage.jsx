import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, CreditCard, Crown, ReceiptText, ShieldCheck, Sparkles, Users } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function PaymentsPage() {
  const { signedIn, profile } = useApp();
  useEffect(() => { document.title = "Payments | Movzen"; }, []);

  return <main className="page-main payments-page">
    <section className="page-heading compact-heading">
      <p className="eyebrow"><CreditCard size={14} /> ACCOUNT BILLING</p>
      <h1>Simple, clear<br /><em>account billing.</em></h1>
      <p>Pick the kind of movie night you want. These are monthly plan previews; checkout is coming soon.</p>
    </section>
    <section className="plan-pricing-section" aria-labelledby="plan-pricing-heading">
      <div className="plan-pricing-heading"><div><p className="eyebrow">THREE WAYS TO WATCH</p><h2 id="plan-pricing-heading">A little more Movzen.</h2></div><span>Simple monthly pricing</span></div>
      <div className="plan-pricing-grid">
        <article className="plan-card"><div className="plan-card-icon"><Sparkles size={18} /></div><p className="eyebrow">THE WEEKEND PICKER</p><h3>Movzen Plus</h3><p className="plan-price"><strong>₹30</strong><span>/ month</span></p><p className="plan-card-copy">For anyone who wants a smoother, more personal way to choose.</p><ul><li><Check size={15} />Ad-free browsing</li><li><Check size={15} />Personalized watchlist and viewing history</li><li><Check size={15} />Save your theme and discovery preferences</li></ul><span className="plan-coming-soon">Coming soon</span></article>
        <article className="plan-card plan-card-featured"><div className="plan-card-icon"><Crown size={18} /></div><p className="eyebrow">THE MOVIE BUFF</p><h3>Movzen Gold</h3><p className="plan-price"><strong>₹50</strong><span>/ month</span></p><p className="plan-card-copy">For curious viewers who like to dig deeper and keep everything organized.</p><ul><li><Check size={15} />Everything in Plus</li><li><Check size={15} />Smart picks shaped by your ratings</li><li><Check size={15} />Custom watchlist collections</li><li><Check size={15} />Deeper viewing insights</li></ul><span className="plan-coming-soon">Coming soon</span></article>
        <article className="plan-card"><div className="plan-card-icon"><Users size={18} /></div><p className="eyebrow">THE HOUSEHOLD CINEMA</p><h3>Movzen Premiere</h3><p className="plan-price"><strong>₹100</strong><span>/ month</span></p><p className="plan-card-copy">For households that want a shared place for everyone’s next favorite.</p><ul><li><Check size={15} />Everything in Gold</li><li><Check size={15} />Up to four personal profiles</li><li><Check size={15} />Shared household watchlists</li><li><Check size={15} />Early access to new discovery tools</li></ul><span className="plan-coming-soon">Coming soon</span></article>
      </div>
      <p className="plan-preview-note">Plans are being shaped now. No payment is collected from this page.</p>
    </section>
    <div className="payments-layout">
      <section className="profile-panel payment-plan-panel">
        <div className="panel-heading"><div><p className="eyebrow">CURRENT PLAN</p><h2>Movzen Free</h2></div><span className="account-state">ACTIVE</span></div>
        <p>Movie discovery, your watchlist, and personal settings are available with your current account.</p>
        <div className="payment-plan-details"><span>Plan price<strong>Free</strong></span><span>Account<strong>{signedIn ? profile?.email || "Signed in" : "Guest"}</strong></span></div>
        {!signedIn && <Link className="quiet-button" to="/signin">Sign in to connect billing to your account <ArrowRight size={14} /></Link>}
      </section>
      <section className="profile-panel payment-method-panel">
        <div className="panel-heading"><div><p className="eyebrow">PAYMENT METHODS</p><h2>Your payment methods</h2></div><CreditCard size={19} /></div>
        <div className="payment-empty-state"><span><ShieldCheck size={18} /></span><div><strong>No payment method saved</strong><p>Movzen is not collecting or storing card details yet.</p></div></div>
        <p className="privacy-note">Secure payment processing will appear here after a billing provider is connected.</p>
      </section>
      <section className="profile-panel payment-history-panel">
        <div className="panel-heading"><div><p className="eyebrow">BILLING ACTIVITY</p><h2>Payment history</h2></div><ReceiptText size={19} /></div>
        <div className="payment-empty-state"><span><ReceiptText size={18} /></span><div><strong>No payments yet</strong><p>Your receipts will appear here when a paid Movzen plan is available.</p></div></div>
        <Link className="quiet-button" to="/settings">Review account settings <ArrowRight size={14} /></Link>
      </section>
    </div>
  </main>;
}
