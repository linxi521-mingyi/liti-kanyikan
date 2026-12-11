/**
 * 多面体展开：与 yymake 几何演示板同一套算法。
 * 沿棱铰链翻折 —— 每一帧都是等距变换（边长不变）。
 * 沿哪些棱剪开 = 面邻接图的一棵生成树；换一棵树 = 另一种展开图。
 */

export type Vec3 = [number, number, number];

export type PolyMesh = {
  V: Vec3[];
  FI: number[][];
};

export type FaceGraph = {
  V: Vec3[];
  FI: number[][];
  N: Vec3[];
  E: { f: number; g: number; e: [number, number] }[];
  base: number;
  n: number;
};

export type UnfoldTree = {
  par: number[];
  hinge: ({ P: Vec3; a: Vec3; phi: number } | null)[];
  fold: Record<string, 1>;
};

export type UnfoldResult = {
  faces: Vec3[][];
  wire: { a: Vec3; b: Vec3; fold: boolean }[];
  netN: Vec3;
};

function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}
function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function scl(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}
function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function crs(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function nrm(a: Vec3): Vec3 {
  const L = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / L, a[1] / L, a[2] / L];
}

/** 罗德里格斯公式：绕任意轴旋转（展开图每一次铰链翻折都靠它） */
function rodrigues(v: Vec3, a: Vec3, th: number): Vec3 {
  const c = Math.cos(th);
  const s = Math.sin(th);
  return add(add(scl(v, c), scl(crs(a, v), s)), scl(a, dot(a, v) * (1 - c)));
}

export function faceNormal(pts: Vec3[]): Vec3 {
  const n: Vec3 = [0, 0, 0];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]);
    n[1] += (a[2] - b[2]) * (a[0] + b[0]);
    n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return nrm(n);
}

function centroid(pts: Vec3[]): Vec3 {
  const c: Vec3 = [0, 0, 0];
  for (const p of pts) {
    c[0] += p[0];
    c[1] += p[1];
    c[2] += p[2];
  }
  return scl(c, 1 / pts.length);
}

/** 棱长为 a 的正方体（坐标系与参考站一致：Y 向上；面法线统一朝外） */
export function makeCube(a = 1): PolyMesh {
  const x = a / 2;
  const y = a / 2;
  const z = a / 2;
  // 与 yymake B3.cuboid 相同顶点序
  const V: Vec3[] = [
    [-x, -y, z],
    [x, -y, z],
    [x, -y, -z],
    [-x, -y, -z],
    [-x, y, z],
    [x, y, z],
    [x, y, -z],
    [-x, y, -z],
  ];
  let FI = [
    [0, 1, 2, 3], // 底
    [4, 5, 6, 7], // 顶
    [0, 1, 5, 4], // 前
    [3, 2, 6, 7], // 后
    [1, 2, 6, 5], // 右
    [0, 3, 7, 4], // 左
  ];
  // 摆正朝向（与参考站 polyhedron 相同）
  const ctr = centroid(V);
  FI = FI.map((f) => {
    const pts = f.map((ix) => V[ix]);
    const n = faceNormal(pts);
    if (dot(n, sub(centroid(pts), ctr)) < 0) return f.slice().reverse();
    return f.slice();
  });
  return { V, FI };
}

export function faceGraph(m: PolyMesh): FaceGraph {
  const { V, FI } = m;
  const n = FI.length;
  const N = FI.map((f) => faceNormal(f.map((k) => V[k])));
  const E: FaceGraph["E"] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const sh: number[] = [];
      for (const a of FI[i]) if (FI[j].includes(a)) sh.push(a);
      if (sh.length === 2) E.push({ f: i, g: j, e: [sh[0], sh[1]] });
    }
  }
  let base = 0;
  let best = 1e9;
  for (let i = 0; i < n; i++) {
    if (N[i][1] < best) {
      best = N[i][1];
      base = i;
    }
  }
  return { V, FI, N, E, base, n };
}

export function treeFromEdges(G: FaceGraph, use: number[]): UnfoldTree | null {
  const adj: { f: number; e: [number, number] }[][] = Array.from({ length: G.n }, () => []);
  for (const idx of use) {
    const e = G.E[idx];
    adj[e.f].push({ f: e.g, e: e.e });
    adj[e.g].push({ f: e.f, e: e.e });
  }
  const par = Array(G.n).fill(-1);
  const hinge: UnfoldTree["hinge"] = Array(G.n).fill(null);
  const seen = Array(G.n).fill(false);
  const fold: Record<string, 1> = {};
  const order = [G.base];
  seen[G.base] = true;

  for (let q = 0; q < order.length; q++) {
    const cf = order[q];
    for (const nb of adj[cf]) {
      if (seen[nb.f]) continue;
      seen[nb.f] = true;
      par[nb.f] = cf;
      const P = G.V[nb.e[0]];
      const ax = nrm(sub(G.V[nb.e[1]], P));
      // 绕这条棱把子面法线转到与父面法线重合，转过去就摊平了
      const nc = G.N[nb.f];
      const np = G.N[cf];
      const phi = Math.atan2(dot(crs(nc, np), ax), dot(nc, np));
      hinge[nb.f] = { P, a: ax, phi };
      fold[`${Math.min(nb.e[0], nb.e[1])}_${Math.max(nb.e[0], nb.e[1])}`] = 1;
      order.push(nb.f);
    }
  }
  for (let i = 0; i < G.n; i++) if (!seen[i]) return null;
  return { par, hinge, fold };
}

export function applyTree(G: FaceGraph, T: UnfoldTree, t: number): UnfoldResult {
  function xf(fi: number, p: Vec3): Vec3 {
    let q = p;
    let k = fi;
    while (T.par[k] >= 0) {
      const h = T.hinge[k]!;
      q = add(h.P, rodrigues(sub(q, h.P), h.a, h.phi * t));
      k = T.par[k];
    }
    return q;
  }

  const faces: Vec3[][] = [];
  const wire: UnfoldResult["wire"] = [];
  for (let i = 0; i < G.n; i++) {
    const pts = G.FI[i].map((k2) => xf(i, G.V[k2]));
    faces.push(pts);
    for (let j = 0; j < pts.length; j++) {
      const ia = G.FI[i][j];
      const ib = G.FI[i][(j + 1) % G.FI[i].length];
      const key = `${Math.min(ia, ib)}_${Math.max(ia, ib)}`;
      wire.push({
        a: pts[j],
        b: pts[(j + 1) % pts.length],
        fold: !!T.fold[key],
      });
    }
  }
  return { faces, wire, netN: G.N[G.base] };
}

function flatten2(net: UnfoldResult): [number, number][][] {
  const n = net.netN;
  const up: Vec3 = Math.abs(n[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
  const ex = nrm(crs(up, n));
  const ey = crs(n, ex);
  return net.faces.map((f) => f.map((p) => [dot(p, ex), dot(p, ey)] as [number, number]));
}

function netOverlaps(net: UnfoldResult): boolean {
  const F = flatten2(net);
  const shrink = (poly: [number, number][]) => {
    const c = [0, 0];
    poly.forEach((q) => {
      c[0] += q[0] / poly.length;
      c[1] += q[1] / poly.length;
    });
    return poly.map((q) => [c[0] + (q[0] - c[0]) * 0.8, c[1] + (q[1] - c[1]) * 0.8] as [number, number]);
  };
  const inside = (pt: [number, number], poly: [number, number][]) => {
    let w = false;
    for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
      const p1 = poly[a];
      const p2 = poly[b];
      if (
        p1[1] > pt[1] !== p2[1] > pt[1] &&
        pt[0] < ((p2[0] - p1[0]) * (pt[1] - p1[1])) / (p2[1] - p1[1] + 1e-30) + p1[0]
      ) {
        w = !w;
      }
    }
    return w;
  };
  const S = F.map(shrink);
  for (let i = 0; i < F.length; i++) {
    for (let j = 0; j < F.length; j++) {
      if (i === j) continue;
      for (const pt of S[i]) if (inside(pt, F[j])) return true;
    }
  }
  return false;
}

function faceAutos(G: FaceGraph): number[][] {
  const n = G.n;
  const A = Array.from({ length: n }, () => Array(n).fill(false));
  G.E.forEach((e) => {
    A[e.f][e.g] = A[e.g][e.f] = true;
  });
  const size = G.FI.map((f) => f.length);
  const autos: number[][] = [];
  const perm: number[] = [];
  const used = Array(n).fill(false);
  const rec = (k: number) => {
    if (k === n) {
      autos.push(perm.slice());
      return;
    }
    for (let v = 0; v < n; v++) {
      if (used[v] || size[v] !== size[k]) continue;
      let ok = true;
      for (let p = 0; p < k; p++) {
        if (A[k][p] !== A[v][perm[p]]) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      perm[k] = v;
      used[v] = true;
      rec(k + 1);
      used[v] = false;
    }
  };
  rec(0);
  return autos;
}

/** 枚举正方体全部 11 种不重叠展开图（边下标列表） */
export function enumCubeNets(): number[][] {
  const G = faceGraph(makeCube(1));
  const need = G.n - 1;
  const out: number[][] = [];
  const seen: Record<string, 1> = {};
  const autos = faceAutos(G);
  const eidx: Record<string, number> = {};
  for (let i = 0; i < G.E.length; i++) {
    const e = G.E[i];
    eidx[`${Math.min(e.f, e.g)}_${Math.max(e.f, e.g)}`] = i;
  }
  const canon = (use: number[]) => {
    let best: string | null = null;
    for (const P of autos) {
      const mapped = use.map((k) => {
        const e = G.E[k];
        return eidx[`${Math.min(P[e.f], P[e.g])}_${Math.max(P[e.f], P[e.g])}`];
      });
      mapped.sort((x, y) => x - y);
      const s = mapped.join(",");
      if (best === null || s < best) best = s;
    }
    return best!;
  };
  const chosen: number[] = [];
  const rec = (start: number) => {
    if (chosen.length === need) {
      const T = treeFromEdges(G, chosen);
      if (!T) return;
      if (netOverlaps(applyTree(G, T, 1))) return;
      const sig = canon(chosen);
      if (seen[sig]) return;
      seen[sig] = 1;
      out.push(chosen.slice());
      return;
    }
    if (G.E.length - start < need - chosen.length) return;
    for (let e = start; e < G.E.length; e++) {
      chosen.push(e);
      rec(e + 1);
      chosen.pop();
    }
  };
  rec(0);
  return out;
}

export type CubeNetSpec = {
  id: string;
  name: string;
  /** 生成树：面邻接图中的边下标 */
  edges: number[];
};

let CACHED_NETS: CubeNetSpec[] | null = null;

export function getCubeNetSpecs(): CubeNetSpec[] {
  if (CACHED_NETS) return CACHED_NETS;
  const edgesList = enumCubeNets();
  CACHED_NETS = edgesList.map((edges, i) => ({
    id: `net-${i}`,
    name: `第 ${i + 1} 种`,
    edges,
  }));
  return CACHED_NETS;
}

/** 展开到进度 t∈[0,1]：0=立体，1=摊平 */
export function unfoldCube(edges: number[], t: number, size = 1): UnfoldResult {
  const G = faceGraph(makeCube(size));
  const T = treeFromEdges(G, edges);
  if (!T) {
    // fallback BFS
    const use: number[] = [];
    const seen = Array(G.n).fill(false);
    const q = [G.base];
    seen[G.base] = true;
    while (q.length) {
      const cf = q.shift()!;
      for (let i = 0; i < G.E.length; i++) {
        const e = G.E[i];
        const o = e.f === cf ? e.g : e.g === cf ? e.f : -1;
        if (o < 0 || seen[o]) continue;
        seen[o] = true;
        use.push(i);
        q.push(o);
      }
    }
    return applyTree(G, treeFromEdges(G, use)!, t);
  }
  return applyTree(G, T, t);
}

/** 缩略图用的 2D 多边形（已摊平） */
export function netThumbPolys(edges: number[]): [number, number][][] {
  return flatten2(unfoldCube(edges, 1, 1));
}
