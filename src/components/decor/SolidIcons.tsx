import type { SolidKind } from "../../app/types";

export function SolidIcon({ kind }: { kind: SolidKind }) {
  const common = { stroke: "#0a3a46", strokeWidth: 1.6, fillOpacity: 0.85 };
  switch (kind) {
    case "cube":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <path d="M14 18 L24 12 L34 18 V30 L24 36 L14 30 Z" fill="#4aa3c0" {...common} />
          <path d="M14 18 L24 24 L34 18 M24 24 V36" fill="none" stroke="#efc15a" strokeWidth="1.3" />
        </svg>
      );
    case "cuboid":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <path d="M10 20 L28 12 L40 18 V30 L22 38 L10 32 Z" fill="#3d9b8f" {...common} />
          <path d="M10 20 L22 26 L40 18 M22 26 V38" fill="none" stroke="#efc15a" strokeWidth="1.2" />
        </svg>
      );
    case "sphere":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <circle cx="24" cy="24" r="12" fill="#5a8fc4" {...common} />
          <ellipse cx="24" cy="24" rx="12" ry="5" fill="none" stroke="#efc15a" strokeWidth="1.3" />
        </svg>
      );
    case "cylinder":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <ellipse cx="24" cy="14" rx="10" ry="4" fill="#5ba8b8" {...common} />
          <path d="M14 14 V32" stroke="#0a3a46" strokeWidth="1.6" fill="none" />
          <path d="M34 14 V32" stroke="#0a3a46" strokeWidth="1.6" fill="none" />
          <ellipse cx="24" cy="32" rx="10" ry="4" fill="#4aa3c0" {...common} />
        </svg>
      );
    case "cone":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <path d="M24 10 L36 34 H12 Z" fill="#e08a4f" {...common} />
          <ellipse cx="24" cy="34" rx="12" ry="4" fill="#d06a4a" {...common} />
        </svg>
      );
    case "triPyramid":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <path d="M24 8 L38 36 H10 Z" fill="#d06a4a" {...common} />
          <path d="M24 8 L28 36" stroke="#efc15a" strokeWidth="1.2" fill="none" />
        </svg>
      );
    case "triPrism":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <path d="M12 30 L24 12 L36 30 Z" fill="#5a9a6a" {...common} />
          <path d="M36 30 L40 26 L28 10 L24 12" fill="#4a8a5a" opacity="0.7" stroke="#0a3a46" strokeWidth="1.2" />
        </svg>
      );
    default:
      return null;
  }
}
