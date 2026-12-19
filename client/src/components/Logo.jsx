export default function Logo({ size = 28 }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="var(--pine)" />
        <path d="M8 22c4 0 4-12 8-12s4 12 8 12" fill="none" stroke="var(--amber)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="logo-word">JobTrail</span>
    </span>
  );
}
