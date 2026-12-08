import * as THREE from "three";
import type { SolidKind } from "../app/types";
import { createSolidGeometry } from "./solids";

const EPS = 1e-5;

function intersectEdgesWithPlane(
  segments: [THREE.Vector3, THREE.Vector3][],
  plane: THREE.Plane,
): THREE.Vector3[] {
  const raw: THREE.Vector3[] = [];
  for (const [a, b] of segments) {
    const da = plane.distanceToPoint(a);
    const db = plane.distanceToPoint(b);
    if (Math.abs(da) < EPS) {
      raw.push(a.clone());
      continue;
    }
    if (Math.abs(db) < EPS) {
      raw.push(b.clone());
      continue;
    }
    if (da * db < 0) {
      const t = da / (da - db);
      raw.push(a.clone().lerp(b, t));
    }
  }
  const uniq: THREE.Vector3[] = [];
  for (const p of raw) {
    if (!uniq.some((q) => q.distanceToSquared(p) < 1e-6)) uniq.push(p);
  }
  return uniq;
}

/** 多面体：只用锐棱（避免三角化对角线）；曲面：用三角形边做折线逼近 */
function collectScaledSegments(
  kind: SolidKind,
  geometry: THREE.BufferGeometry,
  scale: number,
): [THREE.Vector3, THREE.Vector3][] {
  const polyhedra: SolidKind[] = ["cube", "cuboid", "triPrism", "triPyramid"];
  const segments: [THREE.Vector3, THREE.Vector3][] = [];

  if (polyhedra.includes(kind)) {
    const eg = new THREE.EdgesGeometry(geometry, 20);
    const p = eg.getAttribute("position");
    for (let i = 0; i < p.count; i += 2) {
      segments.push([
        new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).multiplyScalar(scale),
        new THREE.Vector3(p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)).multiplyScalar(scale),
      ]);
    }
    eg.dispose();
    return segments;
  }

  // 圆柱 / 圆锥：三角形边，得到圆/椭圆折线
  const index = geometry.index;
  const pos = geometry.getAttribute("position");
  const edgeSet = new Set<string>();
  const add = (ia: number, ib: number) => {
    const i = Math.min(ia, ib);
    const j = Math.max(ia, ib);
    const key = `${i}-${j}`;
    if (edgeSet.has(key)) return;
    edgeSet.add(key);
    segments.push([
      new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).multiplyScalar(scale),
      new THREE.Vector3(pos.getX(j), pos.getY(j), pos.getZ(j)).multiplyScalar(scale),
    ]);
  };
  if (index) {
    for (let i = 0; i < index.count; i += 3) {
      add(index.getX(i), index.getX(i + 1));
      add(index.getX(i + 1), index.getX(i + 2));
      add(index.getX(i + 2), index.getX(i));
    }
  }
  return segments;
}

/** 平面与立体相交，返回按绕序排列的截面顶点 */
export function computeSectionPolygon(
  kind: SolidKind,
  plane: THREE.Plane,
  scale: number,
): THREE.Vector3[] {
  if (kind === "sphere") {
    const r = 1.25 * scale;
    const n = plane.normal.clone().normalize();
    const dist = plane.distanceToPoint(new THREE.Vector3(0, 0, 0));
    const rr = r * r - dist * dist;
    if (rr <= EPS) return [];
    const rad = Math.sqrt(rr);
    const c0 = n.clone().multiplyScalar(-plane.constant);
    const tmp = Math.abs(n.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const u = new THREE.Vector3().crossVectors(n, tmp).normalize();
    const v = new THREE.Vector3().crossVectors(n, u).normalize();
    const pts: THREE.Vector3[] = [];
    const N = 48;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      pts.push(c0.clone().addScaledVector(u, Math.cos(a) * rad).addScaledVector(v, Math.sin(a) * rad));
    }
    return pts;
  }

  const geometry = createSolidGeometry(kind);
  const segments = collectScaledSegments(kind, geometry, scale);
  const uniq = intersectEdgesWithPlane(segments, plane);
  if (uniq.length < 3) return [];
  return orderPolygon(uniq, plane.normal);
}

function orderPolygon(points: THREE.Vector3[], normal: THREE.Vector3): THREE.Vector3[] {
  const center = new THREE.Vector3();
  for (const p of points) center.add(p);
  center.multiplyScalar(1 / points.length);

  const n = normal.clone().normalize();
  const tmp = Math.abs(n.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const u = new THREE.Vector3().crossVectors(n, tmp).normalize();
  const v = new THREE.Vector3().crossVectors(n, u).normalize();

  return [...points].sort((a, b) => {
    const aa = Math.atan2(v.dot(a.clone().sub(center)), u.dot(a.clone().sub(center)));
    const bb = Math.atan2(v.dot(b.clone().sub(center)), u.dot(b.clone().sub(center)));
    return aa - bb;
  });
}

/** 截面填充网格 + 描边点列 */
export function buildSectionGeometries(points: THREE.Vector3[]): {
  fill: THREE.BufferGeometry;
  loop: THREE.BufferGeometry;
} | null {
  if (points.length < 3) return null;

  const center = new THREE.Vector3();
  for (const p of points) center.add(p);
  center.multiplyScalar(1 / points.length);

  const positions: number[] = [];
  const indices: number[] = [];
  // 三角扇：center + ring
  positions.push(center.x, center.y, center.z);
  for (const p of points) positions.push(p.x, p.y, p.z);
  for (let i = 0; i < points.length; i++) {
    const a = i + 1;
    const b = (i + 1) % points.length + 1;
    indices.push(0, a, b);
  }

  const fill = new THREE.BufferGeometry();
  fill.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  fill.setIndex(indices);
  fill.computeVertexNormals();

  // LineSegments：每段两个顶点
  const loopPos: number[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    loopPos.push(a.x, a.y, a.z, b.x, b.y, b.z);
  }
  const loop = new THREE.BufferGeometry();
  loop.setAttribute("position", new THREE.Float32BufferAttribute(loopPos, 3));

  return { fill, loop };
}

export function sectionShapeName(kind: SolidKind, pointCount: number): string {
  if (kind === "sphere") return "圆";
  if (pointCount <= 0) return "截面";
  if (pointCount === 3) return "三角形";
  if (pointCount === 4) return "四边形";
  if (pointCount === 5) return "五边形";
  if (pointCount === 6) return "六边形";
  if (pointCount > 6) return kind === "cylinder" || kind === "cone" ? "椭圆/圆" : `${pointCount} 边形`;
  return "截面";
}
