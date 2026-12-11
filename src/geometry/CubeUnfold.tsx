import { useMemo } from "react";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { FACE_COLORS, FACE_LABELS, type CubeNet } from "./cubeNets";

const SIZE = 1;
const FACE_GEO = new THREE.PlaneGeometry(SIZE * 0.96, SIZE * 0.96);
const FACE_EDGE = new THREE.EdgesGeometry(FACE_GEO);

/** 正方体各面在「折好」时的位姿（plane 默认朝 +Z） */
const CUBE_POSE: Record<number, { pos: [number, number, number]; rot: [number, number, number] }> = {
  0: { pos: [0, 0, SIZE / 2], rot: [0, 0, 0] }, // 前
  1: { pos: [0, 0, -SIZE / 2], rot: [0, Math.PI, 0] }, // 后
  2: { pos: [-SIZE / 2, 0, 0], rot: [0, -Math.PI / 2, 0] }, // 左
  3: { pos: [SIZE / 2, 0, 0], rot: [0, Math.PI / 2, 0] }, // 右
  4: { pos: [0, SIZE / 2, 0], rot: [-Math.PI / 2, 0, 0] }, // 上
  5: { pos: [0, -SIZE / 2, 0], rot: [Math.PI / 2, 0, 0] }, // 下
};

function netFlatPose(net: CubeNet, faceId: number) {
  const face = net.faces.find((f) => f.id === faceId)!;
  const cols = net.faces.map((f) => f.col);
  const rows = net.faces.map((f) => f.row);
  const cx = (Math.min(...cols) + Math.max(...cols)) / 2;
  const cz = (Math.min(...rows) + Math.max(...rows)) / 2;
  return {
    pos: [(face.col - cx) * SIZE, 0.02, (face.row - cz) * SIZE] as [number, number, number],
    // 摊平到地面（XZ），文字朝上
    rot: [-Math.PI / 2, 0, 0] as [number, number, number],
  };
}

function lerpPose(
  a: { pos: [number, number, number]; rot: [number, number, number] },
  b: { pos: [number, number, number]; rot: [number, number, number] },
  t: number,
) {
  const qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(...a.rot));
  const qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(...b.rot));
  const q = qa.clone().slerp(qb, t);
  const e = new THREE.Euler().setFromQuaternion(q);
  return {
    pos: [
      THREE.MathUtils.lerp(a.pos[0], b.pos[0], t),
      THREE.MathUtils.lerp(a.pos[1], b.pos[1], t),
      THREE.MathUtils.lerp(a.pos[2], b.pos[2], t),
    ] as [number, number, number],
    rot: [e.x, e.y, e.z] as [number, number, number],
  };
}

/** 形象的正方体展开：每面带汉字，从盒子翻到平面 */
export function CubeUnfold({ net, progress, scale = 1 }: { net: CubeNet; progress: number; scale?: number }) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  // 前半段先「松动」，后半段摊平，观感更像拆纸盒
  const ease = t * t * (3 - 2 * t);

  const faces = useMemo(() => net.faces.map((f) => f.id), [net]);

  return (
    <group scale={scale} position={[0, 0.2, 0]}>
      {faces.map((id) => {
        const start = CUBE_POSE[id];
        const end = netFlatPose(net, id);
        const pose = lerpPose(start, end, ease);
        return (
          <group key={id} position={pose.pos} rotation={pose.rot}>
            <mesh geometry={FACE_GEO}>
              <meshStandardMaterial
                color={FACE_COLORS[id]}
                side={THREE.DoubleSide}
                roughness={0.4}
                metalness={0.05}
              />
            </mesh>
            <lineSegments geometry={FACE_EDGE}>
              <lineBasicMaterial color="#0a2a31" />
            </lineSegments>
            <Html center distanceFactor={8} style={{ pointerEvents: "none" }} zIndexRange={[30, 0]}>
              <div
                style={{
                  minWidth: 28,
                  height: 28,
                  borderRadius: 8,
                  display: "grid",
                  placeItems: "center",
                  background: "rgba(255,255,255,0.92)",
                  border: "1.5px solid #0a3a46",
                  color: "#0a3a46",
                  fontWeight: 800,
                  fontSize: 14,
                  fontFamily: '"Noto Serif SC","Songti SC",serif',
                  boxShadow: "0 2px 8px rgba(10,42,49,0.15)",
                }}
              >
                {FACE_LABELS[id]}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

/** 右侧大号展开图预览（平面示意） */
export function NetBoardPreview({
  net,
  progress,
}: {
  net: CubeNet;
  progress: number;
}) {
  const cols = net.faces.map((f) => f.col);
  const rows = net.faces.map((f) => f.row);
  const minC = Math.min(...cols);
  const maxC = Math.max(...cols);
  const minR = Math.min(...rows);
  const maxR = Math.max(...rows);
  const cell = 36;
  const pad = 10;
  const w = (maxC - minC + 1) * cell + pad * 2;
  const h = (maxR - minR + 1) * cell + pad * 2;
  const t = progress;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: "block", maxHeight: 160 }}>
      {net.faces.map((f) => {
        const x = pad + (f.col - minC) * cell;
        const y = pad + (f.row - minR) * cell;
        // 未展开时缩在中间，展开后各就各位
        const midX = pad + ((maxC - minC) / 2) * cell;
        const midY = pad + ((maxR - minR) / 2) * cell;
        const px = midX * (1 - t) + x * t;
        const py = midY * (1 - t) + y * t;
        const s = 0.35 + 0.65 * t;
        const ox = px + (cell - 1) * (1 - s) * 0.5;
        const oy = py + (cell - 1) * (1 - s) * 0.5;
        const sz = (cell - 2) * s;
        return (
          <g key={f.id}>
            <rect
              x={ox}
              y={oy}
              width={sz}
              height={sz}
              rx={4}
              fill={FACE_COLORS[f.id]}
              stroke="#0a3a46"
              strokeWidth={1.2}
              opacity={0.55 + 0.45 * t}
            />
            <text
              x={ox + sz / 2}
              y={oy + sz / 2 + 5}
              textAnchor="middle"
              fontSize={12}
              fontWeight={700}
              fill="#fff"
              style={{ fontFamily: "Noto Serif SC, Songti SC, serif" }}
            >
              {FACE_LABELS[f.id]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function unfoldStepTip(progress: number): string {
  if (progress < 0.05) return "① 现在是完整的正方体纸盒——六个面还贴在一起。";
  if (progress < 0.35) return "② 沿着棱慢慢剪开，侧面开始往外翻。";
  if (progress < 0.7) return "③ 各面继续摊平，注意哪几个面连在一起。";
  if (progress < 0.98) return "④ 快摊平了：这就是展开图，表面积就是这些小正方形面积之和。";
  return "⑤ 完全展开！可以对照右边缩略图，认一认「前、后、左、右、上、下」。";
}
