import { useMemo, useState, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Stage3D } from "../../components/Stage3D/Stage3D";
import { StageFrame } from "../../components/ui/StageFrame";
import panel from "../../components/ui/Panel.module.css";
import {
  CUBE_NETS,
  FACE_COLORS,
  FACE_LABELS,
  type CubeNet,
} from "../../geometry/cubeNets";
import { SolidMesh } from "../../geometry/solids";
import type { SolidKind } from "../../app/types";
import styles from "./Nets.module.css";

type NetSolid = Extract<
  SolidKind,
  "cube" | "cuboid" | "cylinder" | "cone" | "triPrism" | "triPyramid" | "sphere"
>;

const NET_SOLIDS: { id: NetSolid; label: string }[] = [
  { id: "cube", label: "正方体" },
  { id: "cuboid", label: "长方体" },
  { id: "cylinder", label: "圆柱" },
  { id: "cone", label: "圆锥" },
  { id: "triPrism", label: "三棱柱" },
  { id: "triPyramid", label: "三棱锥" },
  { id: "sphere", label: "球" },
];

export function Nets() {
  const [kind, setKind] = useState<NetSolid>("cube");
  const [netId, setNetId] = useState(CUBE_NETS[0].id);
  const [progress, setProgress] = useState(0);
  const [tipOpen, setTipOpen] = useState(true);

  const net = CUBE_NETS.find((n) => n.id === netId) ?? CUBE_NETS[0];

  return (
    <div className={panel.layout}>
      <aside className={panel.side}>
        <div className={panel.card}>
          <h2>展开图</h2>
          <p>沿棱剪开、绕棱翻平。虚线是折痕，实线是剪开边。拖动进度条看折叠过程。</p>

          <label className={panel.label} htmlFor="net-solid">
            立体图形
          </label>
          <select
            id="net-solid"
            className={panel.select}
            value={kind}
            onChange={(e) => {
              setKind(e.target.value as NetSolid);
              setProgress(0);
            }}
          >
            {NET_SOLIDS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {kind === "sphere" ? (
          <div className={panel.card}>
            <div className={panel.hint}>
              球面<strong>不可展</strong>：球面上没有「沿棱剪开」的折痕，也无法在不拉伸的前提下摊成平面。课堂金句——「球没有展开图」。
            </div>
          </div>
        ) : (
          <>
            {kind === "cube" && (
              <div className={panel.card}>
                <span className={panel.label}>展开方式（共 11 种）</span>
                <div className={styles.thumbs}>
                  {CUBE_NETS.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      className={`${styles.thumb} ${netId === n.id ? styles.thumbActive : ""}`}
                      onClick={() => {
                        setNetId(n.id);
                        setProgress(0);
                      }}
                      title={n.name}
                    >
                      <NetThumb net={n} />
                      <span>{n.category}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className={panel.card}>
              <label className={panel.label} htmlFor="fold">
                展开进度：{Math.round(progress * 100)}%（0 折叠 · 100 摊平）
              </label>
              <input
                id="fold"
                className={panel.slider}
                type="range"
                min={0}
                max={100}
                value={Math.round(progress * 100)}
                onChange={(e) => setProgress(Number(e.target.value) / 100)}
              />
              <div className={panel.row} style={{ marginTop: 10 }}>
                <button type="button" className={panel.btn} onClick={() => setProgress(0)}>
                  折成立体
                </button>
                <button
                  type="button"
                  className={`${panel.btn} ${panel.btnPrimary}`}
                  onClick={() => setProgress(1)}
                >
                  完全展开
                </button>
              </div>
            </div>

            {kind === "cube" && (
              <div className={panel.card}>
                <button
                  type="button"
                  className={panel.btn}
                  onClick={() => setTipOpen((v) => !v)}
                >
                  {tipOpen ? "收起口诀" : "展开口诀"}
                </button>
                {tipOpen && (
                  <p className={panel.hint} style={{ marginTop: 10 }}>
                    正方体展开口诀：<strong>一线不过四，田凹应弃之</strong>。一条直线上超过 4
                    个正方形、出现「田」或「凹」字形，都不能折成正方体。
                  </p>
                )}
              </div>
            )}

            {(kind === "cylinder" || kind === "cone") && (
              <div className={panel.card}>
                <p className={panel.hint}>
                  {kind === "cylinder"
                    ? "圆柱侧面展开是长方形：长 = 底面周长 2πr，宽 = 高 h；再加上两个圆底面。"
                    : "圆锥侧面展开是扇形：半径 = 母线 l，弧长 = 底面周长 2πr；再加上一个圆底面。"}
                </p>
              </div>
            )}
          </>
        )}
      </aside>

      <StageFrame label="展开图演示台">
        {kind === "sphere" ? (
          <Stage3D showMarks={false}>
            <SolidMesh kind="sphere" mode="ghost" />
          </Stage3D>
        ) : kind === "cube" ? (
          <Stage3D showMarks={false} cameraDistance={7}>
            <CubeNetScene net={net} progress={progress} />
          </Stage3D>
        ) : (
          <Stage3D showMarks={false} cameraDistance={7}>
            <SimpleNetScene kind={kind} progress={progress} />
          </Stage3D>
        )}
      </StageFrame>
    </div>
  );
}

function NetThumb({ net }: { net: CubeNet }) {
  const maxC = Math.max(...net.faces.map((f) => f.col));
  const maxR = Math.max(...net.faces.map((f) => f.row));
  const cell = 10;
  const pad = 2;
  const w = (maxC + 1) * cell + pad * 2;
  const h = (maxR + 1) * cell + pad * 2;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={styles.thumbSvg}>
      {net.faces.map((f) => (
        <rect
          key={f.id}
          x={pad + f.col * cell}
          y={pad + f.row * cell}
          width={cell - 1}
          height={cell - 1}
          rx={1}
          fill={FACE_COLORS[f.id]}
          stroke="#0b3d4a"
          strokeWidth={0.6}
        />
      ))}
    </svg>
  );
}

function FacePlate({
  color,
  label,
  size = 1,
}: {
  color: string;
  label: string;
  size?: number;
}) {
  return (
    <group>
      <mesh>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.45} />
      </mesh>
      <lineSegments>
        <edgesGeometry args={[new THREE.PlaneGeometry(size, size)]} />
        <lineBasicMaterial color="#0b2c33" />
      </lineSegments>
      <sprite position={[0, 0, 0.02]} scale={[0.35, 0.35, 1]}>
        <spriteMaterial
          color="#fff"
          opacity={0}
          transparent
          depthTest={false}
        />
      </sprite>
      {/* label via simple mesh plane text substitute */}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[0.35, 0.35]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.15} />
      </mesh>
      <group userData={{ label }} />
    </group>
  );
}

function CubeNetScene({ net, progress }: { net: CubeNet; progress: number }) {
  const rootRef = useRef<THREE.Group>(null);
  const size = 1;
  const t = progress;

  const byId = useMemo(() => {
    const m = new Map(net.faces.map((f) => [f.id, f]));
    return m;
  }, [net]);

  // Build hierarchy groups each frame via refs map
  const groupRefs = useRef<Record<number, THREE.Group | null>>({});

  useFrame(() => {
    for (const face of net.faces) {
      const g = groupRefs.current[face.id];
      if (!g || !face.hinge) continue;
      const angle = (1 - t) * (-Math.PI / 2);
      g.rotation.set(0, 0, 0);
      if (face.hinge === "x+" || face.hinge === "x-") {
        g.rotation.x = face.hinge === "x+" ? angle : -angle;
      } else {
        g.rotation.z = face.hinge === "z+" ? -angle : angle;
      }
    }
  });

  // Place faces in parent/child hierarchy approximating fold
  const rootFace = net.faces.find((f) => f.parent === null)!;
  const childrenOf = (id: number) => net.faces.filter((f) => f.parent === id);

  function renderFace(id: number, isRoot = false): ReactNode {
    const face = byId.get(id)!;
    const kids = childrenOf(id);
    const color = FACE_COLORS[id];

    // offset from parent hinge
    let pos: [number, number, number] = [0, 0, 0];
    if (!isRoot && face.hinge) {
      if (face.hinge === "x+") pos = [0, -size / 2, 0];
      if (face.hinge === "x-") pos = [0, size / 2, 0];
      if (face.hinge === "z+") pos = [size / 2, 0, 0];
      if (face.hinge === "z-") pos = [-size / 2, 0, 0];
    }

    let plateOffset: [number, number, number] = [0, 0, 0];
    if (!isRoot && face.hinge) {
      if (face.hinge === "x+") plateOffset = [0, -size / 2, 0];
      if (face.hinge === "x-") plateOffset = [0, size / 2, 0];
      if (face.hinge === "z+") plateOffset = [size / 2, 0, 0];
      if (face.hinge === "z-") plateOffset = [-size / 2, 0, 0];
    }

    // When fully open, lift into net layout (lerp from fold positions)
    const netPos: [number, number, number] = [
      (face.col - 1.5) * size,
      0.01,
      (face.row - 1) * size,
    ];

    if (isRoot) {
      return (
        <group
          key={id}
          ref={(el) => {
            groupRefs.current[id] = el;
          }}
          position={[
            THREE.MathUtils.lerp(0, netPos[0], t),
            THREE.MathUtils.lerp(0, netPos[1], t),
            THREE.MathUtils.lerp(0, netPos[2], t),
          ]}
          rotation={[-Math.PI / 2 * t, 0, 0]}
        >
          <group position={[0, 0, 0]}>
            <FacePlate color={color} label={FACE_LABELS[id]} size={size} />
          </group>
          {kids.map((k) => renderFace(k.id))}
        </group>
      );
    }

    return (
      <group key={id} position={pos}>
        <group
          ref={(el) => {
            groupRefs.current[id] = el;
          }}
        >
          <group position={plateOffset}>
            <FacePlate color={color} label={FACE_LABELS[id]} size={size} />
            {kids.map((k) => renderFace(k.id))}
          </group>
        </group>
      </group>
    );
  }

  return (
    <group ref={rootRef} position={[0, 0.2, 0]}>
      {renderFace(rootFace.id, true)}
    </group>
  );
}

function SimpleNetScene({
  kind,
  progress,
}: {
  kind: Exclude<NetSolid, "cube" | "sphere">;
  progress: number;
}) {
  const t = progress;

  if (kind === "cylinder") {
    const open = t * Math.PI;
    return (
      <group>
        <mesh position={[-1.4 * t, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.7, 48]} />
          <meshStandardMaterial color="#3a8a9a" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[1.4 * t, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.7, 48]} />
          <meshStandardMaterial color="#2a7d6f" side={THREE.DoubleSide} />
        </mesh>
        <mesh
          rotation={[0, 0, 0]}
          position={[0, 0.8 * (1 - t), 0]}
        >
          <cylinderGeometry args={[0.7, 0.7, 1.6, 48, 1, true, 0, Math.PI * 2 - open * 0.999]} />
          <meshStandardMaterial color="#1a6b7a" side={THREE.DoubleSide} />
        </mesh>
        <mesh
          rotation={[-Math.PI / 2 * t, 0, 0]}
          position={[0, -0.05, 0.9 * t]}
        >
          <planeGeometry args={[2 * Math.PI * 0.7, 1.6]} />
          <meshStandardMaterial
            color="#1a6b7a"
            side={THREE.DoubleSide}
            transparent
            opacity={0.25 + 0.75 * t}
          />
        </mesh>
      </group>
    );
  }

  if (kind === "cone") {
    const theta = Math.PI * 1.2;
    return (
      <group>
        <mesh position={[0, 0.9 * (1 - t), 0]}>
          <coneGeometry args={[0.85, 1.8, 48, 1, true]} />
          <meshStandardMaterial
            color="#e07a3d"
            side={THREE.DoubleSide}
            transparent
            opacity={1 - t * 0.85}
          />
        </mesh>
        <mesh position={[1.3 * t, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.85, 48]} />
          <meshStandardMaterial color="#c45c3e" side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2 * t, 0, 0]} position={[0, 0.02, 0.2 * t]}>
          <circleGeometry args={[1.8, 48, 0, theta]} />
          <meshStandardMaterial
            color="#e07a3d"
            side={THREE.DoubleSide}
            transparent
            opacity={0.2 + 0.8 * t}
          />
        </mesh>
      </group>
    );
  }

  if (kind === "cuboid") {
    return <CuboidNet progress={t} />;
  }

  // triPrism / triPyramid simplified unfold
  return (
    <group>
      <mesh position={[0, 0.5 * (1 - t), 0]} rotation={[0, 0, 0]}>
        {kind === "triPrism" ? (
          <SolidMesh kind="triPrism" mode={t > 0.5 ? "ghost" : "solid"} />
        ) : (
          <SolidMesh kind="triPyramid" mode={t > 0.5 ? "ghost" : "solid"} />
        )}
      </mesh>
      <group rotation={[-Math.PI / 2 * t, 0, 0]} position={[0, 0.02, 1.2 * t]}>
        {kind === "triPrism" ? (
          <>
            <mesh position={[-1.1, 0, 0]}>
              <planeGeometry args={[1, 1.6]} />
              <meshStandardMaterial color="#4a7c59" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <planeGeometry args={[1, 1.6]} />
              <meshStandardMaterial color="#3d6b4d" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[1.1, 0, 0]}>
              <planeGeometry args={[1, 1.6]} />
              <meshStandardMaterial color="#5a8c69" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 1.1, 0]} rotation={[0, 0, 0]}>
              <bufferGeometry />
            </mesh>
          </>
        ) : (
          <>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[(i - 1) * 1.1, 0, 0]} rotation={[0, 0, 0]}>
                <planeGeometry args={[1.2, 1.4]} />
                <meshStandardMaterial color="#c45c3e" side={THREE.DoubleSide} />
              </mesh>
            ))}
          </>
        )}
      </group>
    </group>
  );
}

function CuboidNet({ progress }: { progress: number }) {
  const t = progress;
  const faces = [
    { pos: [0, 0, 0] as const, color: "#1a6b7a", w: 1.4, h: 1 },
    { pos: [0, 1, 0] as const, color: "#3cb371", w: 1.4, h: 0.9 },
    { pos: [0, -1, 0] as const, color: "#c45c3e", w: 1.4, h: 0.9 },
    { pos: [-1.4, 0, 0] as const, color: "#e07a3d", w: 0.9, h: 1 },
    { pos: [1.4, 0, 0] as const, color: "#f2c14e", w: 0.9, h: 1 },
    { pos: [2.3, 0, 0] as const, color: "#2d8a7a", w: 1.4, h: 1 },
  ];

  return (
    <group rotation={[-Math.PI / 2 * t, 0, 0]} position={[0, 0.6 * (1 - t), 0]}>
      {t < 0.35 ? (
        <SolidMesh kind="cuboid" mode="solid" />
      ) : (
        faces.map((f, i) => (
          <mesh
            key={i}
            position={[f.pos[0], 0.02, f.pos[1]]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[f.w, f.h]} />
            <meshStandardMaterial color={f.color} side={THREE.DoubleSide} />
          </mesh>
        ))
      )}
    </group>
  );
}
