import type { SolidKind } from "../app/types";

export const TEACHING_TIPS: Record<SolidKind, string[]> = {
  cube: [
    "展开图沿棱剪开摊平，每个面的形状、大小不变；表面积就是展开图的面积。",
    "正方体共有 11 种不重叠的展开图。口诀：一线不过四，田凹应弃之。",
    "三视图：主视、左视、俯视都是正方形。",
  ],
  cuboid: [
    "长方体相对的面全等。展开时注意对应边长度要能拼合。",
    "三视图一般是长方形（特殊情况可能为正方形）。",
  ],
  sphere: [
    "球无论从哪个方向看，轮廓都是圆。",
    "球面不可展：无法不拉伸地摊成平面，所以球没有展开图。",
    "用平面去截球，截面永远是圆。",
  ],
  cylinder: [
    "圆柱侧面展开是长方形：长 = 底面周长 2πr，宽 = 高 h。",
    "主视、左视是长方形，俯视是圆。",
    "水平切得圆，竖直切得矩形，斜切得椭圆。",
  ],
  cone: [
    "圆锥侧面展开是扇形：半径是母线，弧长等于底面周长。",
    "主视、左视是等腰三角形；俯视是带圆心的圆（别漏画圆心）。",
  ],
  triPrism: [
    "三棱柱有 5 个面、9 条棱、6 个顶点。",
    "俯视图常为三角形；侧面方向看多为长方形。",
  ],
  triPyramid: [
    "三棱锥（四面体）四个面都是三角形。",
    "从不同方向看，视图多为三角形。",
  ],
};

export function sizeLabel(kind: SolidKind, size: number): string {
  const a = size.toFixed(1);
  switch (kind) {
    case "cube":
      return `棱长 a = ${a} cm`;
    case "cuboid":
      return `长约 ${a} · 宽 ${(size * 0.75).toFixed(1)} · 高 ${(size * 0.85).toFixed(1)} cm`;
    case "cylinder":
    case "cone":
      return `底面半径 r ≈ ${(size * 0.45).toFixed(1)} · 高 h ≈ ${a} cm`;
    case "sphere":
      return `半径 r ≈ ${(size * 0.55).toFixed(1)} cm`;
    default:
      return `尺度约 ${a} cm`;
  }
}
