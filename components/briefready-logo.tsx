import React from "react";

interface BriefReadyLogoProps {
  compact?: boolean;
}

export function BriefReadyLogo({ compact = false }: BriefReadyLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Original mark: unstructured bar fragments resolving into a 2x2 brief grid */}
      <svg
        width={compact ? 26 : 30}
        height={compact ? 26 : 30}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          fill="#F7F7F7"
          stroke="#171717"
          strokeWidth="1.5"
        />
        {/* Left column: raw draft lines */}
        <rect x="6" y="7" width="8" height="2.5" fill="#171717" />
        <rect x="6" y="12.5" width="5.5" height="2.5" fill="#525252" />
        <rect x="6" y="18" width="8" height="2.5" fill="#171717" />
        <rect x="6" y="23" width="4" height="2" fill="#8A8A8A" />
        {/* Divider rule */}
        <line x1="16.5" y1="5" x2="16.5" y2="27" stroke="#BDBDBD" strokeWidth="1" />
        {/* Right column: structured brief cells with orange anchor */}
        <rect x="19" y="7" width="7" height="7" fill="#FF762B" />
        <rect x="19" y="16.5" width="7" height="8.5" fill="#171717" />
      </svg>

      <span className="font-display text-[17px] font-bold uppercase tracking-[0.06em] text-ink leading-none">
        Brief<span className="font-medium text-ink-muted">Ready</span>
      </span>
    </span>
  );
}
