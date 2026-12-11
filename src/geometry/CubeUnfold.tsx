import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { type CubeNet, type NetFace } from "./cubeNets";

const SIZE = 1;
const HALF = SIZE / 2;
/** 参考站风格：统一浅蓝半透明 */
const FACE_COLOR = "#8ec8d6";
const EDGE_CUT = "#0a3a46";
const EDGE_CREASE = "#2a7a8a";

type Hinge = NonNullable<NetFace["hinge"]>;

function hingePivot(hinge: Hinge): [number, number, number] {
  switch (hinge) {
    case "x+":
      return [0, -HALF, 0];
    case "x-":
      return [0, HALF, 0];
    case "z+":
      return [HALF, 0, 0];
    case "z-":
      return [-HALF, 0, 0];
  }
}

function closedAngle(hinge: Hinge): number {
  const a = -Math.PI / 2;
  switch (hinge) {
    case "x+":
      return a;
    case "x-":
      return -a;
    case "z+":
      return -a;
    case "z-":
      return a;
  }
}

function applyHingeRotation(g: THREE.Group, hinge: Hinge, angle: number) {
  g.rotation.set(0, 0, 0);
  if (hinge === "x+" || hinge === "x-") g.rotation.x = angle;
  else g.rotation.z = angle;
}

function creaseEdges(face: NetFace, children: NetFace[]): Set<"t" | "b" | "l" | "r"> {
  const set = new Set<"t" | "b" | "l" | "r">();
  // 与父面相连的边（子面一侧）
  if (face.hinge === "x+") set.add("t");
  if (face.hinge === "x-") set.add("b");
  if (face.hinge === "z+") set.add("l");
  if (face.hinge === "z-") set.add("r");
  // 与子面相连的边（父面一侧）
  for (const c of children) {
    if (c.hinge === "x+") set.add("b");
    if (c.hinge === "x-") set.add("t");
    if (c.hinge === "z+") set.add("r");
    if (c.hinge === "z-") set.add("l");
  }
  return set;
}

function edgePoints(edge: "t" | "b" | "l" | "r"): Float32Array {
  const s = HALF * 0.985;
  switch (edge) {
    case "t":
      return new Float32Array([-s, s, 0.012, s, s, 0.012]);
    case "b":
      return new Float32Array([-s, -s, 0.012, s, -s, 0.012]);
    case "l":
      return new Float32Array([-s, -s, 0.012, -s, s, 0.012]);
    case "r":
      return new Float32Array([s, -s, 0.012, s, s, 0.012]);
  }
}

function makeLineGeo(edges: ("t" | "b" | "l" | "r")[]) {
  const positions: number[] = [];
  for (const e of edges) positions.push(...edgePoints(e));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return g;
}

function DashedCreases({ edges }: { edges: ("t" | "b" | "l" | "r")[] }) {
  const ref = useRef<THREE.LineSegments>(null);
  const geo = useMemo(() => makeLineGeo(edges), [edges]);

  useEffect(() => {
    ref.current?.computeLineDistances();
  }, [geo]);

  if (edges.length === 0) return null;
  return (
    <lineSegments ref={ref} geometry={geo}>
      <lineDashedMaterial color={EDGE_CREASE} dashSize={0.07} gapSize={0.05} scale={1} />
    </lineSegments>
  );
}

function FacePlate({ face, childrenFaces }: { face: NetFace; childrenFaces: NetFace[] }) {
  const creases = useMemo(() => creaseEdges(face, childrenFaces), [face, childrenFaces]);
  const creaseList = useMemo(() => [...creases], [creases]);
  const cuts = useMemo(
    () => (["t", "b", "l", "r"] as const).filter((e) => !creases.has(e)),
    [creases],
  );
  const cutGeo = useMemo(() => makeLineGeo([...cuts]), [cuts]);

  return (
    <group>
      <mesh>
        <planeGeometry args={[SIZE * 0.98, SIZE * 0.98]} />
        <meshStandardMaterial
          color={FACE_COLOR}
          side={THREE.DoubleSide}
          transparent
          opacity={0.78}
          roughness={0.5}
          metalness={0.02}
        />
      </mesh>
      {cuts.length > 0 && (
        <lineSegments geometry={cutGeo}>
          <lineBasicMaterial color={EDGE_CUT} />
        </lineSegments>
      )}
      <DashedCreases edges={creaseList} />
    </group>
  );
}

/**
 * 正方体展开：沿棱剪开、绕铰链翻平（边长全程不变）。
 * progress 0 = 立体，1 = 完全摊平；虚线=折痕，实线=剪开边。
 */
export function CubeUnfold({ net, progress, scale = 1 }: { net: CubeNet; progress: number; scale?: number }) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  const ease = t * t * (3 - 2 * t);
  const easeRef = useRef(ease);
  easeRef.current = ease;

  const byId = useMemo(() => new Map(net.faces.map((f) => [f.id, f])), [net]);
  const childrenOf = useMemo(() => {
    const m = new Map<number, NetFace[]>();
    for (const f of net.faces) {
      if (f.parent == null) continue;
      const list = m.get(f.parent) ?? [];
      list.push(f);
      m.set(f.parent, list);
    }
    return m;
  }, [net]);

  const hingeRefs = useRef<Record<number, THREE.Group | null>>({});
  const rootRef = useRef<THREE.Group>(null);

  const rootFace = net.faces.find((f) => f.parent === null)!;
  const centerShift = useMemo(() => {
    const cols = net.faces.map((f) => f.col);
    const rows = net.faces.map((f) => f.row);
    const cx = (Math.min(...cols) + Math.max(...cols)) / 2;
    const cy = (Math.min(...rows) + Math.max(...rows)) / 2;
    return {
      x: -(cx - rootFace.col) * SIZE,
      y: -(cy - rootFace.row) * SIZE,
    };
  }, [net, rootFace.col, rootFace.row]);

  useFrame(() => {
    const e = easeRef.current;
    for (const face of net.faces) {
      if (!face.hinge) continue;
      const g = hingeRefs.current[face.id];
      if (!g) continue;
      applyHingeRotation(g, face.hinge, closedAngle(face.hinge) * (1 - e));
    }
    if (rootRef.current) {
      // 立着的「盒面」→ 躺平到桌面，便于俯视展开图
      rootRef.current.rotation.x = (-Math.PI / 2) * e;
      rootRef.current.position.x = centerShift.x * e;
      rootRef.current.position.y = centerShift.y * e;
      rootRef.current.position.z = 0;
    }
  });

  function renderFace(id: number, isRoot = false): ReactNode {
    const face = byId.get(id)!;
    const kids = childrenOf.get(id) ?? [];

    if (isRoot) {
      return (
        <group key={id} ref={rootRef}>
          <FacePlate face={face} childrenFaces={kids} />
          {kids.map((k) => renderFace(k.id))}
        </group>
      );
    }

    const hinge = face.hinge!;
    const pivot = hingePivot(hinge);
    const plate = hingePivot(hinge);

    return (
      <group key={id} position={pivot}>
        <group
          ref={(el) => {
            hingeRefs.current[id] = el;
          }}
        >
          <group position={plate}>
            <FacePlate face={face} childrenFaces={kids} />
            {kids.map((k) => renderFace(k.id))}
          </group>
        </group>
      </group>
    );
  }

  return (
    <group scale={scale} position={[0, 0.5 * (1 - ease * 0.35), 0]}>
      {renderFace(rootFace.id, true)}
    </group>
  );
}
