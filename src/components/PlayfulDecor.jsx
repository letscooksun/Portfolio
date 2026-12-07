/* Reusable geometric decorations: squiggles, confetti shapes, and rotational color helpers. */

export const TONES = ['violet', 'pink', 'amber', 'mint'];

export function toneAt(index) {
  return TONES[index % TONES.length];
}

export function SquiggleDivider({ className = '' }) {
  return (
    <svg
      className={`squiggle-divider ${className}`.trim()}
      viewBox="0 0 180 16"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <path
        d="M2 8C12 2 22 2 32 8C42 14 52 14 62 8C72 2 82 2 92 8C102 14 112 14 122 8C132 2 142 2 152 8C162 14 170 14 178 8"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SquiggleUnderline({ className = '' }) {
  return (
    <svg
      className={`squiggle-underline ${className}`.trim()}
      viewBox="0 0 220 18"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <path
        d="M3 11C24 4 42 15 64 9C86 3 106 15 128 9C150 3 172 15 194 9C204 6 212 8 217 10"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ConfettiShapes({ variant = 'hero' }) {
  if (variant === 'hero') {
    return (
      <div className="confetti-layer confetti-layer--hero" aria-hidden="true">
        <span className="geo-shape geo-shape--circle geo-shape--amber hero-blob-circle" />
        <svg className="geo-svg geo-svg--triangle-pink" viewBox="0 0 48 48" fill="none">
          <path d="M24 6L43 40H5L24 6Z" fill="#F472B6" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        <svg className="geo-svg geo-svg--mint-pill" viewBox="0 0 56 28" fill="none">
          <rect x="2" y="2" width="52" height="24" rx="12" fill="#34D399" stroke="#1E293B" strokeWidth="3" />
        </svg>
        <svg className="geo-svg geo-svg--violet-cross" viewBox="0 0 36 36" fill="none">
          <path d="M18 4V32M4 18H32" stroke="#8B5CF6" strokeWidth="5" strokeLinecap="round" />
        </svg>
        <svg className="geo-svg geo-svg--amber-ring" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="14" stroke="#FBBF24" strokeWidth="6" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`confetti-layer confetti-layer--${variant}`} aria-hidden="true">
      <svg className="geo-svg geo-svg--dot-cluster" viewBox="0 0 44 44" fill="none">
        <circle cx="10" cy="10" r="5" fill="#F472B6" stroke="#1E293B" strokeWidth="2.5" />
        <circle cx="30" cy="14" r="4" fill="#FBBF24" stroke="#1E293B" strokeWidth="2.5" />
        <circle cx="18" cy="32" r="6" fill="#34D399" stroke="#1E293B" strokeWidth="2.5" />
      </svg>
      <svg className="geo-svg geo-svg--diamond" viewBox="0 0 36 36" fill="none">
        <path d="M18 3L33 18L18 33L3 18L18 3Z" fill="#8B5CF6" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
