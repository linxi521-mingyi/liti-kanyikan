import panel from "./Panel.module.css";

export function StageFrame({
  children,
  label = "三维演示台",
}: {
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <div className={panel.stageWrap}>
      <div className={panel.stageBadge}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
          <path d="M8 1.5 L14 5 V11 L8 14.5 L2 11 V5 Z" fill="#176878" opacity="0.9" />
          <path d="M8 1.5 L8 8 L14 5 M8 8 L2 5" stroke="#efc15a" strokeWidth="1" fill="none" />
        </svg>
        {label}
      </div>
      {children}
    </div>
  );
}
