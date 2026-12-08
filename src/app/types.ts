export type ModuleId = "home" | "lab" | "stack" | "rollcall";

export type SolidKind =
  | "cube"
  | "cuboid"
  | "cylinder"
  | "cone"
  | "triPrism"
  | "triPyramid"
  | "sphere";

/** 实体图 | 透视图(强调棱线) | 半透明 */
export type ViewMode = "solid" | "wire" | "ghost";

export type OrthoView = "free" | "front" | "left" | "top" | "oblique";

export const MODULES: { id: ModuleId; label: string; shortcut: string }[] = [
  { id: "home", label: "大厅", shortcut: "0" },
  { id: "lab", label: "几何演示", shortcut: "1" },
  { id: "stack", label: "方块堆叠", shortcut: "2" },
  { id: "rollcall", label: "随机点名", shortcut: "3" },
];

export const SOLID_OPTIONS: { id: SolidKind; label: string; tip: string }[] = [
  { id: "cube", label: "正方体", tip: "六个面都是正方形，棱长都相等。" },
  { id: "cuboid", label: "长方体", tip: "六个面是长方形（或正方形），相对的面全等。" },
  { id: "sphere", label: "球", tip: "三视图都是圆；球面不可展成平面。" },
  { id: "cylinder", label: "圆柱", tip: "侧面展开是长方形，底面是圆。" },
  { id: "cone", label: "圆锥", tip: "侧面展开是扇形；俯视图是带圆心的圆。" },
  { id: "triPyramid", label: "三棱锥", tip: "底面三角形，侧面都是三角形，汇于一点。" },
  { id: "triPrism", label: "三棱柱", tip: "两个平行且全等的三角形底面，侧面是长方形。" },
];
