export default function MovzenLogo({ compact = false }) {
  return <span className={compact ? "brand-symbol brand-symbol-compact" : "brand-symbol"} aria-hidden="true">
    <svg viewBox="0 0 32 32" fill="none" role="presentation">
      <path d="M6.5 24V8h4.2l5.3 6.6L21.3 8h4.2v16h-4v-9.5L16 21l-5.5-6.5V24h-4Z" fill="currentColor" />
      <path d="M8 4.5h3m3 0h3m3 0h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  </span>;
}
