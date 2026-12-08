import { useMemo, useState } from "react";
import { Stage3D } from "../../components/Stage3D/Stage3D";
import styles from "./BlockStack.module.css";

const SIZE = 3;
const MAX_H = 4;

function emptyGrid(): number[][] {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

export function BlockStack() {
  const [grid, setGrid] = useState<number[][]>(() => [
    [1, 2, 1],
    [0, 3, 1],
    [2, 1, 0],
  ]);
  const [showDepth, setShowDepth] = useState(false);

  const total = useMemo(
    () => grid.reduce((s, row) => s + row.reduce((a, b) => a + b, 0), 0),
    [grid],
  );

  const frontView = useMemo(() => {
    return Array.from({ length: SIZE }, (_, x) => {
      let max = 0;
      for (let z = 0; z < SIZE; z++) max = Math.max(max, grid[z][x]);
      return max;
    });
  }, [grid]);

  const leftView = useMemo(() => {
    return Array.from({ length: SIZE }, (_, i) => {
      const z = SIZE - 1 - i;
      let max = 0;
      for (let x = 0; x < SIZE; x++) max = Math.max(max, grid[z][x]);
      return max;
    });
  }, [grid]);

  const topView = useMemo(
    () => grid.map((row) => row.map((h) => (h > 0 ? 1 : 0) as number)),
    [grid],
  );

  function bump(z: number, x: number) {
    setGrid((g) => {
      const next = g.map((r) => [...r]);
      next[z][x] = (next[z][x] + 1) % (MAX_H + 1);
      return next;
    });
  }

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.titleBlock}>
          <h2>方块堆叠</h2>
          <p>点格子增减层高 · 上排靠后 · 三视图只看轮廓</p>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.btn} onClick={() => setGrid([[1, 2, 1], [0, 3, 1], [2, 1, 0]])}>
            示例
          </button>
          <button type="button" className={styles.btn} onClick={() => setGrid(emptyGrid())}>
            清空
          </button>
          <button
            type="button"
            className={`${styles.btn} ${showDepth ? styles.btnOn : ""}`}
            onClick={() => setShowDepth((v) => !v)}
          >
            {showDepth ? "隐藏深度" : "标出深度"}
          </button>
        </div>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <em>总数</em>
            <strong>{total}</strong>
          </div>
          <div className={styles.stat}>
            <em>主视</em>
            <strong>{frontView.reduce((a, b) => a + b, 0)}</strong>
          </div>
          <div className={styles.stat}>
            <em>左视</em>
            <strong>{leftView.reduce((a, b) => a + b, 0)}</strong>
          </div>
          <div className={styles.stat}>
            <em>俯视</em>
            <strong>{topView.reduce((s, r) => s + r.reduce((a, b) => a + b, 0), 0)}</strong>
          </div>
        </div>
      </header>

      <div className={styles.main}>
        <aside className={styles.editPane}>
          <div className={styles.paneHead}>
            <span>底面网格</span>
            <small>点击 0→{MAX_H}</small>
          </div>
          <div className={styles.grid}>
            {grid.map((row, z) =>
              row.map((h, x) => (
                <button
                  key={`${z}-${x}`}
                  type="button"
                  className={`${styles.cell} ${h > 0 ? styles.cellOn : ""}`}
                  onClick={() => bump(z, x)}
                  aria-label={`第${z + 1}排第${x + 1}列，高度${h}`}
                >
                  {h}
                </button>
              )),
            )}
          </div>
          <p className={styles.tip}>口诀：长对正、高平齐、宽相等。三视图看不出后面藏了多少。</p>
        </aside>

        <div className={styles.stage}>
          <div className={styles.stageBadge}>三维积木</div>
          <Stage3D showMarks cameraDistance={7.5} showAxes={false}>
            <Blocks grid={grid} />
          </Stage3D>
        </div>
      </div>

      <section className={styles.viewsRow}>
        <ViewBoard
          title="主视图（前）"
          heights={frontView}
          depth={showDepth ? colDepth(grid, "front") : undefined}
        />
        <ViewBoard
          title="左视图"
          heights={leftView}
          depth={showDepth ? colDepth(grid, "left") : undefined}
        />
        <TopBoard title="俯视图" map={topView} heights={showDepth ? grid : undefined} />
      </section>
    </div>
  );
}

function colDepth(grid: number[][], dir: "front" | "left"): number[] {
  if (dir === "front") {
    return Array.from({ length: SIZE }, (_, x) => {
      let count = 0;
      for (let z = 0; z < SIZE; z++) if (grid[z][x] > 0) count++;
      return count;
    });
  }
  return Array.from({ length: SIZE }, (_, i) => {
    const z = SIZE - 1 - i;
    let count = 0;
    for (let x = 0; x < SIZE; x++) if (grid[z][x] > 0) count++;
    return count;
  });
}

function ViewBoard({
  title,
  heights,
  depth,
}: {
  title: string;
  heights: number[];
  depth?: number[];
}) {
  return (
    <div className={styles.viewCard}>
      <strong>{title}</strong>
      <div className={styles.bars}>
        {heights.map((h, i) => (
          <div key={i} className={styles.barCol}>
            {Array.from({ length: MAX_H }, (_, level) => {
              const filled = MAX_H - level <= h;
              return (
                <div
                  key={level}
                  className={`${styles.barCell} ${filled ? styles.barFilled : ""}`}
                />
              );
            })}
            {depth && <span className={styles.depth}>{depth[i]}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function TopBoard({
  title,
  map,
  heights,
}: {
  title: string;
  map: number[][];
  heights?: number[][];
}) {
  return (
    <div className={styles.viewCard}>
      <strong>{title}</strong>
      <div className={styles.topGrid}>
        {map.map((row, z) =>
          row.map((v, x) => (
            <div
              key={`${z}-${x}`}
              className={`${styles.topCell} ${v ? styles.barFilled : ""}`}
            >
              {heights ? heights[z][x] || "" : ""}
            </div>
          )),
        )}
      </div>
    </div>
  );
}

function Blocks({ grid }: { grid: number[][] }) {
  const cubes: { x: number; y: number; z: number }[] = [];
  for (let z = 0; z < SIZE; z++) {
    for (let x = 0; x < SIZE; x++) {
      for (let y = 0; y < grid[z][x]; y++) {
        cubes.push({ x, y, z });
      }
    }
  }
  const offset = (SIZE - 1) / 2;
  const palette = ["#176878", "#e07035", "#efc15a", "#2faf6e", "#3d6ea8"];
  return (
    <group position={[0, -1, 0]}>
      {cubes.map((c, i) => (
        <mesh
          key={i}
          position={[c.x - offset, c.y + 0.5, c.z - offset]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.92, 0.92, 0.92]} />
          <meshStandardMaterial
            color={palette[(c.x + c.y + c.z) % palette.length]}
            roughness={0.38}
            metalness={0.06}
          />
        </mesh>
      ))}
    </group>
  );
}
