import { useMemo } from "react";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { SolidKind, ViewMode } from "../app/types";

const COLORS: Record<SolidKind, string> = {
  cube: "#4aa3c0",
  cuboid: "#3d9b8f",
  cylinder: "#5ba8b8",
  cone: "#e08a4f",
  triPrism: "#5a9a6a",
  triPyramid: "#d06a4a",
  sphere: "#5a8fc4",
};

type SolidMeshProps = {
  kind: SolidKind;
  mode?: ViewMode;
  color?: string;
  scale?: number;
  showDims?: boolean;
  showVertices?: boolean;
};

export function createSolidGeometry(kind: SolidKind): THREE.BufferGeometry {
  switch (kind) {
    case "cube":
      return new THREE.BoxGeometry(2, 2, 2);
    case "cuboid":
      return new THREE.BoxGeometry(2.4, 1.6, 1.8);
    case "cylinder":
      return new THREE.CylinderGeometry(1, 1, 2.2, 48);
    case "cone":
      return new THREE.ConeGeometry(1.1, 2.2, 48);
    case "sphere":
      return new THREE.SphereGeometry(1.25, 48, 32);
    case "triPrism": {
      const shape = new THREE.Shape();
      shape.moveTo(0, 1.15);
      shape.lineTo(-1.1, -0.75);
      shape.lineTo(1.1, -0.75);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 2,
        bevelEnabled: false,
      });
      geo.rotateX(-Math.PI / 2);
      geo.center();
      return geo;
    }
    case "triPyramid": {
      const geo = new THREE.ConeGeometry(1.25, 2.1, 3);
      geo.rotateY(Math.PI / 6);
      return geo;
    }
    default:
      return new THREE.BoxGeometry(2, 2, 2);
  }
}

export function SolidMesh({
  kind,
  mode = "solid",
  color,
  scale = 1,
  showDims = false,
  showVertices = false,
}: SolidMeshProps) {
  const c = color ?? COLORS[kind];
  const edgeColor = mode === "wire" ? "#0b2c33" : "#1a3a42";

  const geometry = useMemo(() => createSolidGeometry(kind), [kind]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry, 18), [geometry]);

  const opacity = mode === "ghost" ? 0.38 : mode === "wire" ? 0.12 : 1;
  const edgeOpacity = mode === "wire" ? 0.95 : mode === "ghost" ? 0.8 : 0.55;

  const dimText = useMemo(() => {
    const a = (2 * scale).toFixed(1);
    if (kind === "cube") return [`a=${a}`];
    if (kind === "cuboid") return [`长${(2.4 * scale).toFixed(1)}`, `高${(1.6 * scale).toFixed(1)}`];
    if (kind === "cylinder" || kind === "cone")
      return [`r=${(scale).toFixed(1)}`, `h=${(2.2 * scale).toFixed(1)}`];
    if (kind === "sphere") return [`r=${(1.25 * scale).toFixed(1)}`];
    return [`尺度 ${a}`];
  }, [kind, scale]);

  return (
    <group scale={scale}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          color={c}
          transparent={mode !== "solid"}
          opacity={opacity}
          roughness={0.34}
          metalness={0.08}
          side={THREE.DoubleSide}
          depthWrite={mode === "solid"}
        />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={edgeColor} transparent opacity={edgeOpacity} />
      </lineSegments>

      {showDims && (
        <Html position={[0, 1.45, 0]} center distanceFactor={10} style={{ pointerEvents: "none" }}>
          <div
            style={{
              background: "rgba(255,255,255,0.88)",
              border: "1px solid rgba(10,58,70,0.18)",
              borderRadius: 8,
              padding: "4px 8px",
              fontSize: 12,
              fontWeight: 700,
              color: "#0a3a46",
              whiteSpace: "nowrap",
              boxShadow: "0 4px 12px rgba(10,42,49,0.1)",
            }}
          >
            {dimText.join(" · ")}
          </div>
        </Html>
      )}

      {showVertices && kind !== "sphere" && kind !== "cylinder" && (
        <VertexLabels kind={kind} />
      )}
    </group>
  );
}

type LabeledVertex = { label: string; pos: [number, number, number] };

/** 课本常见顶点字母顺序（前下左起 A…） */
function vertexLabels(kind: SolidKind): LabeledVertex[] {
  if (kind === "cube") {
    const s = 1;
    return [
      { label: "A", pos: [-s, -s, s] },
      { label: "B", pos: [s, -s, s] },
      { label: "C", pos: [s, -s, -s] },
      { label: "D", pos: [-s, -s, -s] },
      { label: "E", pos: [-s, s, s] },
      { label: "F", pos: [s, s, s] },
      { label: "G", pos: [s, s, -s] },
      { label: "H", pos: [-s, s, -s] },
    ];
  }
  if (kind === "cuboid") {
    return [
      { label: "A", pos: [-1.2, -0.8, 0.9] },
      { label: "B", pos: [1.2, -0.8, 0.9] },
      { label: "C", pos: [1.2, -0.8, -0.9] },
      { label: "D", pos: [-1.2, -0.8, -0.9] },
      { label: "E", pos: [-1.2, 0.8, 0.9] },
      { label: "F", pos: [1.2, 0.8, 0.9] },
      { label: "G", pos: [1.2, 0.8, -0.9] },
      { label: "H", pos: [-1.2, 0.8, -0.9] },
    ];
  }
  if (kind === "triPyramid") {
    return [
      { label: "S", pos: [0, 1.05, 0] },
      { label: "A", pos: [1.08, -1.05, 0] },
      { label: "B", pos: [-0.54, -1.05, 0.94] },
      { label: "C", pos: [-0.54, -1.05, -0.94] },
    ];
  }
  if (kind === "cone") {
    return [{ label: "S", pos: [0, 1.1, 0] }];
  }
  // triPrism：下底 ABC，上底 DEF
  return [
    { label: "A", pos: [0, -1.0, 1] },
    { label: "B", pos: [-1.0, -0.65, 1] },
    { label: "C", pos: [1.0, -0.65, 1] },
    { label: "D", pos: [0, 1.0, -1] },
    { label: "E", pos: [-1.0, -0.65, -1] },
    { label: "F", pos: [1.0, -0.65, -1] },
  ];
}

function VertexLabels({ kind }: { kind: SolidKind }) {
  const pts = useMemo(() => vertexLabels(kind), [kind]);

  return (
    <group>
      {pts.map((v) => (
        <group key={v.label} position={v.pos}>
          <mesh>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshBasicMaterial color="#0a3a46" />
          </mesh>
          <Html
            center
            distanceFactor={9}
            position={[0.12, 0.14, 0.12]}
            style={{ pointerEvents: "none" }}
            zIndexRange={[20, 0]}
          >
            <span
              style={{
                display: "grid",
                placeItems: "center",
                minWidth: 22,
                height: 22,
                padding: "0 5px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.94)",
                border: "1.5px solid #0a3a46",
                color: "#0a3a46",
                fontWeight: 800,
                fontSize: 13,
                fontFamily: '"Noto Serif SC", "Songti SC", serif',
                boxShadow: "0 3px 10px rgba(10,42,49,0.16)",
                lineHeight: 1,
              }}
            >
              {v.label}
            </span>
          </Html>
        </group>
      ))}
    </group>
  );
}

export function OrientationMarks({ scale = 1 }: { scale?: number }) {
  const d = 1.55 * Math.max(scale, 0.85);
  return (
    <group>
      <mesh position={[0, 0, d]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#e85d4c" emissive="#e85d4c" emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, d, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#3cb371" emissive="#3cb371" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
}

export function silhouetteHint(kind: SolidKind, view: "front" | "left" | "top"): string {
  const map: Record<SolidKind, Record<"front" | "left" | "top", string>> = {
    cube: { front: "正方形", left: "正方形", top: "正方形" },
    cuboid: { front: "长方形", left: "长方形", top: "长方形" },
    cylinder: { front: "长方形", left: "长方形", top: "圆" },
    cone: { front: "等腰三角形", left: "等腰三角形", top: "圆（含圆心）" },
    triPrism: { front: "长方形 / 三角形", left: "长方形", top: "三角形" },
    triPyramid: { front: "三角形", left: "三角形", top: "三角形" },
    sphere: { front: "圆", left: "圆", top: "圆" },
  };
  return map[kind][view];
}
