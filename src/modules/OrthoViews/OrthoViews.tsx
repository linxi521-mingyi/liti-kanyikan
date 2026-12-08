import { useState } from "react";
import { Stage3D } from "../../components/Stage3D/Stage3D";
import { StageFrame } from "../../components/ui/StageFrame";
import panel from "../../components/ui/Panel.module.css";
import { SolidMesh, silhouetteHint } from "../../geometry/solids";
import {
  SOLID_OPTIONS,
  type OrthoView,
  type SolidKind,
  type ViewMode,
} from "../../app/types";
import styles from "./OrthoViews.module.css";

export function OrthoViews() {
  const [kind, setKind] = useState<SolidKind>("cube");
  const [mode, setMode] = useState<ViewMode>("solid");
  const [ortho, setOrtho] = useState<OrthoView>("free");

  const views: { id: OrthoView; label: string }[] = [
    { id: "free", label: "自由旋转" },
    { id: "front", label: "主视图" },
    { id: "left", label: "左视图" },
    { id: "top", label: "俯视图" },
    { id: "oblique", label: "斜视" },
  ];

  return (
    <div className={panel.layout}>
      <aside className={panel.side}>
        <div className={panel.card}>
          <h2>三视图观察</h2>
          <p>拖动画布任意旋转。点主视 / 左视 / 俯视，对齐标准投影方向。</p>

          <label className={panel.label} htmlFor="solid-select">
            选择立体图形
          </label>
          <select
            id="solid-select"
            className={panel.select}
            value={kind}
            onChange={(e) => setKind(e.target.value as SolidKind)}
          >
            {SOLID_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className={panel.card}>
          <span className={panel.label}>视角</span>
          <div className={panel.row}>
            {views.map((v) => (
              <button
                key={v.id}
                type="button"
                className={`${panel.btn} ${ortho === v.id ? panel.btnActive : ""}`}
                onClick={() => setOrtho(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        <div className={panel.card}>
          <span className={panel.label}>画法</span>
          <div className={panel.row}>
            <button
              type="button"
              className={`${panel.btn} ${mode === "solid" ? panel.btnActive : ""}`}
              onClick={() => setMode("solid")}
            >
              实体
            </button>
            <button
              type="button"
              className={`${panel.btn} ${mode === "ghost" ? panel.btnActive : ""}`}
              onClick={() => setMode("ghost")}
            >
              半透明
            </button>
          </div>
          <p className={panel.hint} style={{ marginTop: 12 }}>
            红点标「前」，绿点标「上」。投影时建议打开顶部「投影模式」。
          </p>
        </div>

        <div className={panel.card}>
          <span className={panel.label}>平面轮廓对照</span>
          <div className={styles.silGrid}>
            {(["front", "left", "top"] as const).map((v) => (
              <div key={v} className={styles.silCard}>
                <strong>{v === "front" ? "主视图" : v === "left" ? "左视图" : "俯视图"}</strong>
                <Silhouette kind={kind} view={v} />
                <em>{silhouetteHint(kind, v)}</em>
              </div>
            ))}
          </div>
        </div>
      </aside>

      <StageFrame label="三视图演示台">
        <Stage3D ortho={ortho}>
          <SolidMesh kind={kind} mode={mode} />
        </Stage3D>
      </StageFrame>
    </div>
  );
}

function Silhouette({
  kind,
  view,
}: {
  kind: SolidKind;
  view: "front" | "left" | "top";
}) {
  const common = { fill: "rgba(26,107,122,0.35)", stroke: "#0b3d4a", strokeWidth: 2 };

  if (kind === "sphere" || (kind === "cylinder" && view === "top") || (kind === "cone" && view === "top")) {
    return (
      <svg viewBox="0 0 60 60" className={styles.silSvg}>
        <circle cx="30" cy="30" r="18" {...common} />
        {kind === "cone" && view === "top" && <circle cx="30" cy="30" r="2" fill="#0b3d4a" />}
      </svg>
    );
  }

  if (kind === "cone" && (view === "front" || view === "left")) {
    return (
      <svg viewBox="0 0 60 60" className={styles.silSvg}>
        <polygon points="30,10 10,48 50,48" {...common} />
      </svg>
    );
  }

  if (kind === "cylinder" && (view === "front" || view === "left")) {
    return (
      <svg viewBox="0 0 60 60" className={styles.silSvg}>
        <rect x="14" y="12" width="32" height="36" rx="2" {...common} />
      </svg>
    );
  }

  if (kind === "cube" || (kind === "cuboid" && view === "front")) {
    const w = kind === "cuboid" && view === "front" ? 36 : 28;
    const h = kind === "cuboid" && view === "front" ? 24 : 28;
    return (
      <svg viewBox="0 0 60 60" className={styles.silSvg}>
        <rect x={(60 - w) / 2} y={(60 - h) / 2} width={w} height={h} rx="2" {...common} />
      </svg>
    );
  }

  if (kind === "triPrism" && view === "top") {
    return (
      <svg viewBox="0 0 60 60" className={styles.silSvg}>
        <polygon points="30,12 10,46 50,46" {...common} />
      </svg>
    );
  }

  if (kind === "triPyramid" || kind === "triPrism") {
    return (
      <svg viewBox="0 0 60 60" className={styles.silSvg}>
        <polygon points="30,12 10,46 50,46" {...common} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 60 60" className={styles.silSvg}>
      <rect x="14" y="18" width="32" height="24" rx="2" {...common} />
    </svg>
  );
}
