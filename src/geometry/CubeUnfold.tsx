import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { unfoldCube, type UnfoldResult } from "./polyUnfold";

const FACE_COLOR = "#8ec8d6";
const EDGE_CUT = "#0a3a46";
const EDGE_CREASE = "#3a8a9a";

function faceGeometry(pts: [number, number, number][]) {
  const geo = new THREE.BufferGeometry();
  // 四边形拆成两个三角
  const [a, b, c, d] = pts;
  const pos = new Float32Array([
    ...a,
    ...b,
    ...c,
    ...a,
    ...c,
    ...(d ?? c),
  ]);
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return geo;
}

function wireGeometry(segments: { a: [number, number, number]; b: [number, number, number] }[]) {
  const pos: number[] = [];
  for (const s of segments) {
    pos.push(...s.a, ...s.b);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  return geo;
}

function DashedLines({
  segments,
}: {
  segments: { a: [number, number, number]; b: [number, number, number] }[];
}) {
  const ref = useRef<THREE.LineSegments>(null);
  const geo = useMemo(() => wireGeometry(segments), [segments]);
  useEffect(() => {
    ref.current?.computeLineDistances();
  }, [geo, segments]);
  if (segments.length === 0) return null;
  return (
    <lineSegments ref={ref} geometry={geo}>
      <lineDashedMaterial color={EDGE_CREASE} dashSize={0.08} gapSize={0.055} />
    </lineSegments>
  );
}

/**
 * 正方体展开（参考 yymake）：
 * 从立体出发，沿生成树的棱用罗德里格斯公式绕棱翻平。
 * progress 0 = 完整正方体，1 = 完全摊平；虚线=折痕，实线=剪开边。
 */
export function CubeUnfold({
  edges,
  progress,
  scale = 1,
}: {
  edges: number[];
  progress: number;
  scale?: number;
}) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  const result: UnfoldResult = useMemo(() => unfoldCube(edges, t, 1), [edges, t]);

  const faceGeos = useMemo(() => result.faces.map((f) => faceGeometry(f)), [result]);
  const cutSegs = useMemo(() => result.wire.filter((w) => !w.fold), [result]);
  const foldSegs = useMemo(() => result.wire.filter((w) => w.fold), [result]);

  const dedupe = (segs: typeof cutSegs) => {
    const seen = new Set<string>();
    const out: typeof segs = [];
    for (const s of segs) {
      const key = [s.a, s.b]
        .map((p) => p.map((n) => n.toFixed(4)).join(","))
        .sort()
        .join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(s);
    }
    return out;
  };

  const uniqueFold = useMemo(() => dedupe(foldSegs), [foldSegs]);
  const uniqueCut = useMemo(() => dedupe(cutSegs), [cutSegs]);
  const cutGeo = useMemo(() => wireGeometry(uniqueCut), [uniqueCut]);

  return (
    <group scale={scale} position={[0, 0.15, 0]}>
      {faceGeos.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial
            color={FACE_COLOR}
            side={THREE.DoubleSide}
            transparent
            opacity={0.78}
            roughness={0.45}
            metalness={0.02}
          />
        </mesh>
      ))}
      <lineSegments geometry={cutGeo}>
        <lineBasicMaterial color={EDGE_CUT} />
      </lineSegments>
      <DashedLines segments={uniqueFold} />
    </group>
  );
}
