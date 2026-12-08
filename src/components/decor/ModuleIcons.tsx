type IconProps = { className?: string };

export function IconViews({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 72 72" aria-hidden>
      <rect x="8" y="18" width="28" height="28" rx="3" fill="#176878" opacity="0.85" />
      <path d="M36 18 L56 28 V48 L36 58 Z" fill="#efc15a" opacity="0.9" />
      <path d="M36 18 L56 28 L36 38 L16 28 Z" fill="#e07035" opacity="0.75" />
      <circle cx="22" cy="54" r="3" fill="#e85d4c" />
      <circle cx="52" cy="16" r="3" fill="#2faf6e" />
    </svg>
  );
}

export function IconNets({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 72 72" aria-hidden>
      <rect x="28" y="8" width="16" height="16" rx="2" fill="#176878" />
      <rect x="12" y="24" width="16" height="16" rx="2" fill="#e07035" />
      <rect x="28" y="24" width="16" height="16" rx="2" fill="#0a3a46" />
      <rect x="44" y="24" width="16" height="16" rx="2" fill="#efc15a" />
      <rect x="28" y="40" width="16" height="16" rx="2" fill="#2faf6e" />
      <rect x="28" y="56" width="16" height="8" rx="2" fill="#176878" opacity="0.45" />
    </svg>
  );
}

export function IconStack({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 72 72" aria-hidden>
      <rect x="12" y="44" width="16" height="16" rx="2" fill="#176878" />
      <rect x="28" y="44" width="16" height="16" rx="2" fill="#176878" />
      <rect x="28" y="28" width="16" height="16" rx="2" fill="#e07035" />
      <rect x="44" y="44" width="16" height="16" rx="2" fill="#efc15a" />
      <rect x="44" y="28" width="16" height="16" rx="2" fill="#2faf6e" />
      <rect x="44" y="12" width="16" height="16" rx="2" fill="#0a3a46" />
    </svg>
  );
}

export function IconSection({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 72 72" aria-hidden>
      <path d="M18 54 L36 14 L54 54 Z" fill="#176878" opacity="0.35" stroke="#0a3a46" strokeWidth="2" />
      <path d="M18 54 L54 54 L42 34 L30 34 Z" fill="#e07035" opacity="0.85" />
      <line x1="10" y1="40" x2="62" y2="28" stroke="#efc15a" strokeWidth="2.5" strokeDasharray="5 4" />
    </svg>
  );
}

export function IconRoll({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 72 72" aria-hidden>
      <rect x="14" y="16" width="44" height="44" rx="10" fill="#0a3a46" />
      <text x="36" y="46" textAnchor="middle" fontSize="22" fontWeight="700" fill="#efc15a" fontFamily="Noto Serif SC, serif">
        66
      </text>
      <circle cx="54" cy="18" r="8" fill="#e07035" />
    </svg>
  );
}
