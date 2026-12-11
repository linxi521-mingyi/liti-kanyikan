import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Stage3D } from "../../components/Stage3D/Stage3D";
import { SolidIcon } from "../../components/decor/SolidIcons";
import { SolidMesh, silhouetteHint, createSolidGeometry } from "../../geometry/solids";
import { TEACHING_TIPS, sizeLabel } from "../../geometry/tips";
import { CubeUnfold } from "../../geometry/CubeUnfold";
import { getCubeNetSpecs, netThumbPolys, type CubeNetSpec } from "../../geometry/polyUnfold";
import {
  buildSectionGeometries,
  computeSectionPolygon,
  sectionShapeName,
} from "../../geometry/sectionCap";
import {
  SOLID_OPTIONS,
  type OrthoView,
  type SolidKind,
  type ViewMode,
} from "../../app/types";
import styles from "./GeometryLab.module.css";

export function GeometryLab() {
  const [kind, setKind] = useState<SolidKind>("cube");
  const [mode, setMode] = useState<ViewMode>("ghost");
  const [ortho, setOrtho] = useState<OrthoView>("oblique");
  const [size, setSize] = useState(4);
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [showMarks, setShowMarks] = useState(true);
  const [showDims, setShowDims] = useState(true);
  const [showVertices, setShowVertices] = useState(true);
  const [az, setAz] = useState(-45);
  const [el, setEl] = useState(35);

  const [unfoldOn, setUnfoldOn] = useState(false);
  const cubeNets = useMemo(() => getCubeNetSpecs(), []);
  const [netId, setNetId] = useState(() => getCubeNetSpecs()[0]?.id ?? "net-0");
  const [fold, setFold] = useState(0);
  const [playing, setPlaying] = useState(false);

  const [sectionOn, setSectionOn] = useState(false);
  const [yaw, setYaw] = useState(0);
  const [pitch, setPitch] = useState(90);
  const [cut, setCut] = useState(50);
  const [flipSide, setFlipSide] = useState(false);
  const [showCap, setShowCap] = useState(true);

  const scale = size / 4;
  const net = cubeNets.find((n) => n.id === netId) ?? cubeNets[0];
  const tips = TEACHING_TIPS[kind];
  const tip = tips[Math.min(1, tips.length - 1)];

  useEffect(() => {
    if (!playing || !unfoldOn) return;
    if (kind === "sphere") {
      setPlaying(false);
      return;
    }
    const id = window.setInterval(() => {
      setFold((v) => {
        if (v >= 1) {
          setPlaying(false);
          return 1;
        }
        return Math.min(1, v + 0.02);
      });
    }, 40);
    return () => window.clearInterval(id);
  }, [playing, kind, unfoldOn]);

  useEffect(() => {
    setFold(0);
    setPlaying(false);
    setUnfoldOn(false);
    setSectionOn(false);
  }, [kind]);

  // 勾选展开：半透明 + 斜视；接近摊平后俯视看展开图
  useEffect(() => {
    if (!unfoldOn || kind === "sphere") return;
    setMode("ghost");
    setOrtho("oblique");
  }, [unfoldOn, kind]);

  useEffect(() => {
    if (!unfoldOn || kind === "sphere") return;
    if (fold > 0.75) setOrtho("top");
  }, [unfoldOn, fold, kind]);

  const plane = useMemo(() => {
    const normal = new THREE.Vector3(0, 1, 0);
    normal.applyAxisAngle(new THREE.Vector3(1, 0, 0), ((90 - pitch) * Math.PI) / 180);
    normal.applyAxisAngle(new THREE.Vector3(0, 1, 0), (yaw * Math.PI) / 180);
    normal.normalize();
    let constant = -((cut - 50) / 50) * 1.2 * scale;
    if (flipSide) {
      normal.negate();
      constant = -constant;
    }
    return { normal, constant };
  }, [yaw, pitch, cut, scale, flipSide]);

  const showUnfold = unfoldOn && kind !== "sphere";

  return (
    <div className={styles.lab}>
      {/* 左栏：选图形 + 尺寸 + 显示 */}
      <aside className={styles.panel}>
        <div className={styles.card}>
          <h3>立体图形</h3>
          <div className={styles.shapeGrid}>
            {SOLID_OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`${styles.shapeBtn} ${kind === o.id ? styles.shapeActive : ""}`}
                onClick={() => setKind(o.id)}
              >
                <SolidIcon kind={o.id} />
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.sliderRow}>
            <label htmlFor="size">{sizeLabel(kind, size)}</label>
            <input
              id="size"
              type="range"
              min={2}
              max={6}
              step={0.1}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            />
          </div>
        </div>

        <div className={styles.card}>
          <h3>显示选项</h3>
          <div className={styles.checks}>
            <label className={styles.check}>
              <input type="checkbox" checked={showDims} onChange={(e) => setShowDims(e.target.checked)} />
              尺寸标注
            </label>
            <label className={styles.check}>
              <input type="checkbox" checked={showVertices} onChange={(e) => setShowVertices(e.target.checked)} />
              顶点字母
            </label>
            <label className={styles.check}>
              <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
              参考网格
            </label>
            <label className={styles.check}>
              <input type="checkbox" checked={showAxes} onChange={(e) => setShowAxes(e.target.checked)} />
              坐标轴
            </label>
            <label className={styles.check}>
              <input type="checkbox" checked={showMarks} onChange={(e) => setShowMarks(e.target.checked)} />
              方位记号（前/上）
            </label>
          </div>
        </div>
      </aside>

      {/* 中栏：演示台 */}
      <section className={styles.center}>
        <div className={styles.toolbar}>
          <div className={styles.toolGroup}>
            {(
              [
                ["solid", "实体图"],
                ["wire", "透视图"],
                ["ghost", "半透明"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`${styles.toolBtn} ${mode === id ? styles.toolActive : ""}`}
                onClick={() => setMode(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className={styles.toolGroup}>
            {(
              [
                ["front", "正视"],
                ["top", "俯视"],
                ["left", "侧视"],
                ["oblique", "斜视"],
                ["free", "自由"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`${styles.toolBtn} ${ortho === id ? styles.toolActive : ""}`}
                onClick={() => setOrtho(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className={styles.angles}>
            方位角 {az}° · 仰角 {el}°
          </div>
        </div>

        <div className={styles.stage}>
          <Stage3D
            ortho={ortho}
            showMarks={showMarks && !showUnfold}
            showGrid={showGrid}
            showAxes={showAxes}
            markScale={scale}
            onAngles={(a, e) => {
              setAz(a);
              setEl(e);
            }}
          >
            {showUnfold ? (
              <UnfoldPreview kind={kind} fold={fold} net={net} scale={scale} />
            ) : sectionOn ? (
              <Sectioned
                kind={kind}
                scale={scale}
                plane={plane}
                showDims={showDims}
                dimText={sizeLabel(kind, size)}
                showCap={showCap}
              />
            ) : (
              <SolidMesh
                kind={kind}
                mode={mode}
                scale={scale}
                showDims={showDims}
                showVertices={showVertices}
              />
            )}
          </Stage3D>
        </div>

        <div className={styles.hintBar}>
          <span>按住拖动旋转 · 滚轮缩放 · 双击复位</span>
          <div className={styles.silRow}>
            <span className={styles.silPill}>主视 {silhouetteHint(kind, "front")}</span>
            <span className={styles.silPill}>左视 {silhouetteHint(kind, "left")}</span>
            <span className={styles.silPill}>俯视 {silhouetteHint(kind, "top")}</span>
          </div>
        </div>
      </section>

      {/* 右栏：展开 + 截面 + 提示 */}
      <aside className={`${styles.panel} ${styles.right}`}>
        <div className={styles.card}>
          <h3>展开图</h3>
          {kind === "sphere" ? (
            <p className={styles.tip}>
              球面<strong>不可展</strong>：无法不拉伸地摊成平面，球没有展开图。
            </p>
          ) : (
            <>
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={unfoldOn}
                  onChange={(e) => {
                    const on = e.target.checked;
                    setUnfoldOn(on);
                    setPlaying(false);
                    setFold(0);
                    if (on) setSectionOn(false);
                  }}
                />
                把它拆开摊平
              </label>

              {unfoldOn && (
                <div className={styles.unfoldBody}>
                  {kind === "cube" && (
                    <>
                      <div className={styles.netHeader}>
                        <span>展开方式</span>
                        <span className={styles.netCount}>共 {cubeNets.length} 种</span>
                      </div>
                      <div className={styles.thumbs}>
                        {cubeNets.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            className={`${styles.thumb} ${netId === n.id ? styles.thumbActive : ""}`}
                            onClick={() => {
                              setNetId(n.id);
                              setFold(0);
                              setPlaying(false);
                            }}
                            title={n.name}
                            aria-label={n.name}
                          >
                            <NetThumb edges={n.edges} />
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {kind !== "cube" && (
                    <p className={styles.unfoldHint}>
                      {kind === "cylinder" && "侧面摊开像一张长方形纸，上下再贴两个圆。"}
                      {kind === "cone" && "侧面摊开像一把扇子，再贴上底面圆。"}
                      {(kind === "cuboid" || kind === "triPrism" || kind === "triPyramid") &&
                        "想象把纸模型沿棱剪开，慢慢摊到桌面上。"}
                    </p>
                  )}

                  <div className={styles.progressRow}>
                    <span>展开进度</span>
                    <strong>{Math.round(fold * 100)}%</strong>
                  </div>
                  <input
                    id="fold"
                    className={styles.foldRange}
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(fold * 100)}
                    onChange={(e) => {
                      setPlaying(false);
                      setFold(Number(e.target.value) / 100);
                    }}
                    aria-label="展开进度"
                  />

                  <div className={styles.unfoldActions}>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnPrimary}`}
                      onClick={() => {
                        if (fold >= 1) setFold(0);
                        setPlaying(true);
                      }}
                    >
                      {playing ? "播放中…" : "播放"}
                    </button>
                    <button
                      type="button"
                      className={styles.btn}
                      onClick={() => {
                        setPlaying(false);
                        setFold(0);
                      }}
                    >
                      复原
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className={styles.card}>
          <h3>截面</h3>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={sectionOn}
              onChange={(e) => {
                setSectionOn(e.target.checked);
                if (e.target.checked) {
                  setUnfoldOn(false);
                  setFold(0);
                  setPlaying(false);
                }
              }}
            />
            用平面剖开
          </label>
          {sectionOn && (
            <>
              <label className={styles.check} style={{ marginTop: 8 }}>
                <input
                  type="checkbox"
                  checked={showCap}
                  onChange={(e) => setShowCap(e.target.checked)}
                />
                显示截面封口
              </label>
              <p style={{ margin: "4px 0 8px", fontSize: "0.8rem", color: "var(--ink-soft)" }}>
                封口形状随切口变化（三角 / 四边 / 六边 / 圆…），可关闭
              </p>
              <div className={styles.sliderRow}>
                <label>刀口方向 {yaw}°</label>
                <input type="range" min={0} max={360} value={yaw} onChange={(e) => setYaw(Number(e.target.value))} />
              </div>
              <div className={styles.sliderRow}>
                <label>倾角 {pitch}°</label>
                <input type="range" min={0} max={90} value={pitch} onChange={(e) => setPitch(Number(e.target.value))} />
              </div>
              <div className={styles.sliderRow}>
                <label>切到 {cut}%</label>
                <input type="range" min={5} max={95} value={cut} onChange={(e) => setCut(Number(e.target.value))} />
              </div>
              <div className={styles.row} style={{ marginTop: 8 }}>
                <button
                  type="button"
                  className={styles.btn}
                  onClick={() => {
                    setYaw(0);
                    setPitch(90);
                    setCut(50);
                  }}
                >
                  水平切
                </button>
                <button
                  type="button"
                  className={styles.btn}
                  onClick={() => {
                    setYaw(0);
                    setPitch(0);
                    setCut(50);
                  }}
                >
                  竖直切
                </button>
                {kind === "cube" && (
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnActive}`}
                    onClick={() => {
                      setYaw(45);
                      setPitch(55);
                      setCut(50);
                    }}
                  >
                    正六边形
                  </button>
                )}
                <button
                  type="button"
                  className={styles.btn}
                  onClick={() => setFlipSide((v) => !v)}
                >
                  翻转保留侧
                </button>
              </div>
              <p className={styles.tip} style={{ marginTop: 8 }}>
                切开后只保留一侧。{sectionHint(kind, pitch)}
              </p>
            </>
          )}
        </div>

        <div className={styles.card}>
          <h3>课堂提示</h3>
          <p className={styles.tip}>{tip}</p>
        </div>
      </aside>
    </div>
  );
}

function sectionHint(kind: SolidKind, pitch: number): string {
  if (kind === "sphere") return "球无论怎么切，截面都是圆。";
  if (kind === "cylinder") {
    if (pitch > 75) return "水平切：截面是圆。";
    if (pitch < 20) return "竖直切：截面是矩形。";
    return "斜切：截面是椭圆。";
  }
  if (kind === "cone") return "可切出圆、椭圆或三角形。";
  if (kind === "cube" || kind === "cuboid") return "可切出三角形、矩形、五边形、六边形等。";
  return "拖动滑块观察截面如何变化。";
}

function NetThumb({ edges }: { edges: number[] }) {
  const polys = useMemo(() => netThumbPolys(edges), [edges]);
  const flat = polys.flat();
  const xs = flat.map((p) => p[0]);
  const ys = flat.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const pad = 0.08;
  const w = maxX - minX + pad * 2;
  const h = maxY - minY + pad * 2;
  return (
    <svg viewBox={`${minX - pad} ${-(maxY + pad)} ${w} ${h}`} aria-hidden>
      {polys.map((poly, i) => (
        <polygon
          key={i}
          points={poly.map(([x, y]) => `${x},${-y}`).join(" ")}
          fill="#e8f4f7"
          stroke="#1a6b7a"
          strokeWidth={0.04}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

function UnfoldPreview({
  kind,
  fold,
  net,
  scale,
}: {
  kind: SolidKind;
  fold: number;
  net: CubeNetSpec;
  scale: number;
}) {
  const t = fold;
  if (kind === "cube") {
    return <CubeUnfold edges={net.edges} progress={t} scale={scale} />;
  }

  // 其它体：侧面绕底边翻平（边长不变的示意）
  const ease = t * t * (3 - 2 * t);
  const sideW = kind === "cylinder" ? Math.PI * 2 : kind === "cone" ? 2.4 : 2.2;
  const sideH = kind === "cone" ? 2.2 : 1.8;
  return (
    <group scale={scale}>
      <group scale={1 - ease * 0.4} position={[0, 0.1 * (1 - ease), 0]}>
        <SolidMesh kind={kind} mode={ease > 0.45 ? "ghost" : "solid"} />
      </group>
      <group position={[0, -0.9, 0.55]} rotation={[-Math.PI / 2 * ease, 0, 0]}>
        <group position={[0, sideH / 2, 0]}>
          <mesh>
            <planeGeometry args={[sideW, sideH]} />
            <meshStandardMaterial
              color="#8ec8d6"
              transparent
              opacity={0.25 + 0.55 * ease}
              side={THREE.DoubleSide}
              roughness={0.5}
            />
          </mesh>
          <lineSegments>
            <edgesGeometry args={[new THREE.PlaneGeometry(sideW, sideH)]} />
            <lineBasicMaterial color="#0a3a46" />
          </lineSegments>
          {ease > 0.15 && (
            <Html position={[0, 0, 0.02]} center distanceFactor={10} style={{ pointerEvents: "none" }}>
              <div
                style={{
                  background: "rgba(255,255,255,0.9)",
                  border: "1px solid #0a3a46",
                  borderRadius: 8,
                  padding: "3px 8px",
                  fontWeight: 700,
                  fontSize: 12,
                  color: "#0a3a46",
                  whiteSpace: "nowrap",
                }}
              >
                {kind === "cylinder" ? "侧面 → 长方形" : kind === "cone" ? "侧面 → 扇形" : "表面摊平"}
              </div>
            </Html>
          )}
        </group>
      </group>
    </group>
  );
}

function Sectioned({
  kind,
  scale,
  plane,
  showDims,
  dimText,
  showCap,
}: {
  kind: SolidKind;
  scale: number;
  plane: { normal: THREE.Vector3; constant: number };
  showDims: boolean;
  dimText: string;
  showCap: boolean;
}) {
  const clipPlane = useMemo(
    () => new THREE.Plane(plane.normal.clone(), plane.constant),
    [plane],
  );
  const clipPlanes = useMemo(() => [clipPlane], [clipPlane]);

  const gl = useThree((s) => s.gl);
  useEffect(() => {
    gl.localClippingEnabled = true;
    return () => {
      gl.localClippingEnabled = false;
    };
  }, [gl]);

  const geometry = useMemo(() => createSolidGeometry(kind), [kind]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry, 18), [geometry]);

  const sectionPts = useMemo(
    () => computeSectionPolygon(kind, clipPlane, scale),
    [kind, clipPlane, scale],
  );

  const sectionGeos = useMemo(() => {
    const built = buildSectionGeometries(sectionPts);
    return built;
  }, [sectionPts]);

  useEffect(() => {
    return () => {
      sectionGeos?.fill.dispose();
      sectionGeos?.loop.dispose();
    };
  }, [sectionGeos]);

  const color =
    {
      cube: "#4aa3c0",
      cuboid: "#3d9b8f",
      cylinder: "#5ba8b8",
      cone: "#e08a4f",
      triPrism: "#5a9a6a",
      triPyramid: "#d06a4a",
      sphere: "#5a8fc4",
    }[kind] ?? "#4aa3c0";

  const shapeLabel = sectionShapeName(kind, sectionPts.length);

  return (
    <group>
      {/* 只保留切开后的一侧 */}
      <group scale={scale}>
        <mesh geometry={geometry} castShadow>
          <meshStandardMaterial
            color={color}
            transparent
            opacity={0.42}
            roughness={0.34}
            metalness={0.06}
            side={THREE.DoubleSide}
            depthWrite={false}
            clippingPlanes={clipPlanes}
            clipShadows
          />
        </mesh>
        <lineSegments geometry={edges}>
          <lineBasicMaterial
            color="#1a4a55"
            transparent
            opacity={0.85}
            clippingPlanes={clipPlanes}
          />
        </lineSegments>
      </group>

      {/* 真实截面多边形封口 + 橙色描边（非圆） */}
      {showCap && sectionGeos && (
        <group renderOrder={2}>
          <mesh geometry={sectionGeos.fill}>
            <meshStandardMaterial
              color="#d4a574"
              transparent
              opacity={0.88}
              roughness={0.5}
              metalness={0.04}
              side={THREE.DoubleSide}
              polygonOffset
              polygonOffsetFactor={-2}
            />
          </mesh>
          <lineSegments geometry={sectionGeos.loop}>
            <lineBasicMaterial color="#e07035" />
          </lineSegments>
        </group>
      )}

      {/* 仅描边：不填色时也能看出截面形状 */}
      {!showCap && sectionGeos && (
        <lineSegments geometry={sectionGeos.loop} renderOrder={2}>
          <lineBasicMaterial color="#e07035" />
        </lineSegments>
      )}

      <Html position={[0, 1.7 * scale, 0]} center distanceFactor={10} style={{ pointerEvents: "none" }}>
        <div
          style={{
            background: "rgba(255,255,255,0.92)",
            border: "1px solid rgba(10,58,70,0.18)",
            borderRadius: 8,
            padding: "4px 8px",
            fontSize: 12,
            fontWeight: 700,
            color: "#0a3a46",
            whiteSpace: "nowrap",
          }}
        >
          截面：{shapeLabel}
          {showDims ? ` · ${dimText}` : ""}
        </div>
      </Html>
    </group>
  );
}
