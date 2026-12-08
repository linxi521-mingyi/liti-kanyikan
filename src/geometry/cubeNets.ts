/**
 * 11 non-overlapping cube nets as adjacency layouts on a grid.
 * Each face id: 0=front, 1=back, 2=left, 3=right, 4=top, 5=bottom
 * Layout cells are [col, row] for the 2D net; fold animation uses hinge parents.
 */

export type NetFace = {
  id: number;
  col: number;
  row: number;
  /** hinge relative to parent face when folding; null = root */
  parent: number | null;
  /** axis of hinge in local parent space when folding toward net */
  hinge: "x+" | "x-" | "z+" | "z-" | null;
};

export type CubeNet = {
  id: string;
  name: string;
  category: string;
  faces: NetFace[];
};

/** Classic 11 cube nets */
export const CUBE_NETS: CubeNet[] = [
  {
    id: "141-a",
    name: "一四一 · A",
    category: "一四一",
    faces: [
      { id: 5, col: 1, row: 0, parent: null, hinge: null },
      { id: 0, col: 1, row: 1, parent: 5, hinge: "x+" },
      { id: 2, col: 0, row: 1, parent: 0, hinge: "z-" },
      { id: 3, col: 2, row: 1, parent: 0, hinge: "z+" },
      { id: 1, col: 3, row: 1, parent: 3, hinge: "z+" },
      { id: 4, col: 1, row: 2, parent: 0, hinge: "x+" },
    ],
  },
  {
    id: "141-b",
    name: "一四一 · B",
    category: "一四一",
    faces: [
      { id: 5, col: 2, row: 0, parent: null, hinge: null },
      { id: 0, col: 0, row: 1, parent: 2, hinge: "z-" },
      { id: 2, col: 1, row: 1, parent: 5, hinge: "x+" },
      { id: 3, col: 2, row: 1, parent: 5, hinge: "z+" },
      { id: 1, col: 3, row: 1, parent: 3, hinge: "z+" },
      { id: 4, col: 2, row: 2, parent: 3, hinge: "x+" },
    ],
  },
  {
    id: "141-c",
    name: "一四一 · C",
    category: "一四一",
    faces: [
      { id: 5, col: 0, row: 0, parent: null, hinge: null },
      { id: 0, col: 0, row: 1, parent: 5, hinge: "x+" },
      { id: 2, col: 1, row: 1, parent: 0, hinge: "z+" },
      { id: 3, col: 2, row: 1, parent: 2, hinge: "z+" },
      { id: 1, col: 3, row: 1, parent: 3, hinge: "z+" },
      { id: 4, col: 0, row: 2, parent: 0, hinge: "x+" },
    ],
  },
  {
    id: "141-d",
    name: "一四一 · D",
    category: "一四一",
    faces: [
      { id: 4, col: 1, row: 0, parent: 0, hinge: "x-" },
      { id: 0, col: 1, row: 1, parent: null, hinge: null },
      { id: 2, col: 0, row: 1, parent: 0, hinge: "z-" },
      { id: 3, col: 2, row: 1, parent: 0, hinge: "z+" },
      { id: 1, col: 3, row: 1, parent: 3, hinge: "z+" },
      { id: 5, col: 1, row: 2, parent: 0, hinge: "x+" },
    ],
  },
  {
    id: "141-e",
    name: "一四一 · E",
    category: "一四一",
    faces: [
      { id: 4, col: 0, row: 0, parent: 0, hinge: "x-" },
      { id: 0, col: 0, row: 1, parent: null, hinge: null },
      { id: 2, col: 1, row: 1, parent: 0, hinge: "z+" },
      { id: 3, col: 2, row: 1, parent: 2, hinge: "z+" },
      { id: 1, col: 3, row: 1, parent: 3, hinge: "z+" },
      { id: 5, col: 1, row: 2, parent: 2, hinge: "x+" },
    ],
  },
  {
    id: "141-f",
    name: "一四一 · F",
    category: "一四一",
    faces: [
      { id: 4, col: 2, row: 0, parent: 3, hinge: "x-" },
      { id: 0, col: 0, row: 1, parent: 2, hinge: "z-" },
      { id: 2, col: 1, row: 1, parent: null, hinge: null },
      { id: 3, col: 2, row: 1, parent: 2, hinge: "z+" },
      { id: 1, col: 3, row: 1, parent: 3, hinge: "z+" },
      { id: 5, col: 1, row: 2, parent: 2, hinge: "x+" },
    ],
  },
  {
    id: "231-a",
    name: "二三一 · A",
    category: "二三一",
    faces: [
      { id: 4, col: 0, row: 0, parent: 2, hinge: "x-" },
      { id: 2, col: 1, row: 0, parent: 0, hinge: "z-" },
      { id: 0, col: 1, row: 1, parent: null, hinge: null },
      { id: 3, col: 2, row: 1, parent: 0, hinge: "z+" },
      { id: 1, col: 3, row: 1, parent: 3, hinge: "z+" },
      { id: 5, col: 1, row: 2, parent: 0, hinge: "x+" },
    ],
  },
  {
    id: "231-b",
    name: "二三一 · B",
    category: "二三一",
    faces: [
      { id: 4, col: 1, row: 0, parent: 0, hinge: "x-" },
      { id: 2, col: 2, row: 0, parent: 4, hinge: "z+" },
      { id: 0, col: 1, row: 1, parent: null, hinge: null },
      { id: 3, col: 2, row: 1, parent: 0, hinge: "z+" },
      { id: 1, col: 3, row: 1, parent: 3, hinge: "z+" },
      { id: 5, col: 1, row: 2, parent: 0, hinge: "x+" },
    ],
  },
  {
    id: "231-c",
    name: "二三一 · C",
    category: "二三一",
    faces: [
      { id: 4, col: 2, row: 0, parent: 3, hinge: "x-" },
      { id: 2, col: 3, row: 0, parent: 4, hinge: "z+" },
      { id: 0, col: 1, row: 1, parent: null, hinge: null },
      { id: 3, col: 2, row: 1, parent: 0, hinge: "z+" },
      { id: 1, col: 3, row: 1, parent: 3, hinge: "z+" },
      { id: 5, col: 1, row: 2, parent: 0, hinge: "x+" },
    ],
  },
  {
    id: "222",
    name: "二二二 · 阶梯",
    category: "二二二",
    faces: [
      { id: 4, col: 0, row: 0, parent: 2, hinge: "x-" },
      { id: 2, col: 0, row: 1, parent: 0, hinge: "z-" },
      { id: 0, col: 1, row: 1, parent: null, hinge: null },
      { id: 3, col: 2, row: 1, parent: 0, hinge: "z+" },
      { id: 1, col: 2, row: 2, parent: 3, hinge: "x+" },
      { id: 5, col: 1, row: 2, parent: 0, hinge: "x+" },
    ],
  },
  {
    id: "33",
    name: "三三 · 错开",
    category: "三三",
    faces: [
      { id: 4, col: 0, row: 0, parent: 2, hinge: "x-" },
      { id: 2, col: 1, row: 0, parent: 0, hinge: "z-" },
      { id: 0, col: 2, row: 0, parent: null, hinge: null },
      { id: 3, col: 1, row: 1, parent: 2, hinge: "x+" },
      { id: 1, col: 2, row: 1, parent: 0, hinge: "x+" },
      { id: 5, col: 3, row: 1, parent: 1, hinge: "z+" },
    ],
  },
];

export const FACE_COLORS = [
  "#1a6b7a", // front
  "#2d8a7a", // back
  "#e07a3d", // left
  "#f2c14e", // right
  "#3cb371", // top
  "#c45c3e", // bottom
];

export const FACE_LABELS = ["前", "后", "左", "右", "上", "下"];
