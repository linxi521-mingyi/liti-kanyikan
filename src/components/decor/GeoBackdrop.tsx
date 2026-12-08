import styles from "./GeoBackdrop.module.css";

/** Decorative isometric / drafting graphics behind classroom pages */
export function GeoBackdrop({ dense = false }: { dense?: boolean }) {
  return (
    <div className={`${styles.wrap} ${dense ? styles.dense : ""}`} aria-hidden>
      <svg className={styles.svg} viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="gWarm" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#efc15a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#e07035" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="gCool" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#176878" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0a3a46" stopOpacity="0.08" />
          </linearGradient>
          <pattern id="draft" width="36" height="36" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
            <path d="M0 36V0" stroke="rgba(10,58,70,0.06)" strokeWidth="1" />
          </pattern>
        </defs>

        <rect width="1200" height="800" fill="url(#draft)" />

        {/* large isometric cube wire */}
        <g className={styles.floatA} opacity="0.55">
          <path
            d="M860 120 L980 180 L980 320 L860 380 L740 320 L740 180 Z"
            fill="url(#gCool)"
            stroke="#0a3a46"
            strokeWidth="2"
          />
          <path d="M860 120 L860 260 M740 180 L860 240 L980 180 M740 320 L860 260 L980 320" fill="none" stroke="#efc15a" strokeWidth="1.6" />
        </g>

        {/* cone silhouette */}
        <g className={styles.floatB} opacity="0.45">
          <ellipse cx="180" cy="520" rx="70" ry="22" fill="url(#gWarm)" stroke="#0a3a46" strokeWidth="1.5" />
          <path d="M180 360 L250 520 L110 520 Z" fill="rgba(224,112,53,0.18)" stroke="#0a3a46" strokeWidth="1.5" />
        </g>

        {/* cylinder */}
        <g className={styles.floatC} opacity="0.4">
          <ellipse cx="1040" cy="520" rx="48" ry="16" fill="rgba(23,104,120,0.25)" stroke="#0a3a46" strokeWidth="1.4" />
          <path d="M992 520 V640" stroke="#0a3a46" strokeWidth="1.4" />
          <path d="M1088 520 V640" stroke="#0a3a46" strokeWidth="1.4" />
          <ellipse cx="1040" cy="640" rx="48" ry="16" fill="rgba(23,104,120,0.2)" stroke="#0a3a46" strokeWidth="1.4" />
        </g>

        {/* sphere rings */}
        <g className={styles.floatD} opacity="0.5">
          <circle cx="220" cy="180" r="58" fill="none" stroke="#176878" strokeWidth="2" />
          <ellipse cx="220" cy="180" rx="58" ry="22" fill="none" stroke="#efc15a" strokeWidth="1.6" />
          <ellipse cx="220" cy="180" rx="22" ry="58" fill="none" stroke="#0a3a46" strokeWidth="1.2" opacity="0.5" />
        </g>

        {/* small prism cluster */}
        <g className={styles.floatE} opacity="0.42">
          <path d="M520 680 L560 700 L560 740 L520 760 L480 740 L480 700 Z" fill="rgba(23,104,120,0.2)" stroke="#0a3a46" strokeWidth="1.3" />
          <path d="M575 655 L615 675 L615 715 L575 735 L535 715 L535 675 Z" fill="rgba(224,112,53,0.18)" stroke="#0a3a46" strokeWidth="1.3" />
          <path d="M470 640 L510 660 L510 700 L470 720 L430 700 L430 660 Z" fill="rgba(239,193,90,0.22)" stroke="#0a3a46" strokeWidth="1.3" />
        </g>

        {/* dashed construction arcs */}
        <path
          d="M40 300 Q300 80 600 220 T1180 160"
          fill="none"
          stroke="rgba(10,58,70,0.12)"
          strokeWidth="1.5"
          strokeDasharray="8 10"
        />
        <path
          d="M20 640 Q360 720 700 600 T1180 680"
          fill="none"
          stroke="rgba(224,112,53,0.18)"
          strokeWidth="1.5"
          strokeDasharray="6 12"
        />
      </svg>
    </div>
  );
}
