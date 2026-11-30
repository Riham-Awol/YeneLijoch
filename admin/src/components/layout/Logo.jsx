export function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 64 64" className="size-10 shrink-0" aria-hidden>
        <rect width="64" height="64" rx="16" fill="#1F8A5B" />
        <circle cx="32" cy="32" r="19" fill="#F2B705" />
        <circle cx="32" cy="32" r="11" fill="#D64533" />
        <circle cx="32" cy="32" r="5" fill="#FFF8EC" />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <div className="font-extrabold">Little Ethiopia</div>
          <div className="text-xs font-semibold text-ink-muted">Admin</div>
        </div>
      )}
    </div>
  );
}
