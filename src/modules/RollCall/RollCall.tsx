import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../../app/AppContext";
import styles from "./RollCall.module.css";

const TOTAL = 66;
const SCORE_DELTAS = [5, 3, 1, -1, -3, -5] as const;

export function RollCall() {
  const { module } = useApp();
  const [pool, setPool] = useState<number[]>(() =>
    Array.from({ length: TOTAL }, (_, i) => i + 1),
  );
  const [picked, setPicked] = useState<number[]>([]);
  const [scores, setScores] = useState<Record<number, number>>({});
  const [current, setCurrent] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [display, setDisplay] = useState(1);
  const [activeId, setActiveId] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const remaining = pool.length;

  const stopSpin = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const draw = useCallback(() => {
    if (spinning || pool.length === 0) return;
    setSpinning(true);
    setCurrent(null);
    setActiveId(null);

    const target = pool[Math.floor(Math.random() * pool.length)];
    let ticks = 0;
    const maxTicks = 28 + Math.floor(Math.random() * 10);

    stopSpin();
    timerRef.current = window.setInterval(() => {
      ticks += 1;
      setDisplay(pool[Math.floor(Math.random() * pool.length)]);
      if (ticks >= maxTicks) {
        stopSpin();
        setDisplay(target);
        setCurrent(target);
        setActiveId(target);
        setPool((p) => p.filter((n) => n !== target));
        setPicked((p) => [target, ...p]);
        setSpinning(false);
      }
    }, 55);
  }, [pool, spinning, stopSpin]);

  useEffect(() => {
    if (module !== "rollcall") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        draw();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [module, draw]);

  useEffect(() => () => stopSpin(), [stopSpin]);

  const resetRound = () => {
    stopSpin();
    setPool(Array.from({ length: TOTAL }, (_, i) => i + 1));
    setPicked([]);
    setCurrent(null);
    setDisplay(1);
    setSpinning(false);
    setActiveId(null);
  };

  const clearScores = () => {
    setScores({});
    setActiveId(null);
  };

  const applyScore = (id: number, delta: number) => {
    setScores((prev) => {
      const next = (prev[id] ?? 0) + delta;
      return { ...prev, [id]: next };
    });
  };

  const ranking = useMemo(() => {
    return Object.entries(scores)
      .map(([id, score]) => ({ id: Number(id), score }))
      .filter((r) => r.score !== 0)
      .sort((a, b) => b.score - a.score || a.id - b.id);
  }, [scores]);

  return (
    <div className={styles.page}>
      <div className={styles.stage}>
        <div className={styles.ring} aria-hidden />
        <div className={`${styles.ring} ${styles.ring2}`} aria-hidden />
        <p className={styles.kicker}>课堂随机点名 · 学号 1–{TOTAL}</p>
        <button
          type="button"
          className={`${styles.number} ${spinning ? styles.spinning : ""} ${current ? styles.landed : ""} ${current && !spinning ? styles.numberClickable : ""}`}
          onClick={() => {
            if (current && !spinning) setActiveId(current);
          }}
          disabled={!current || spinning}
          title={current ? "点击给该同学加减分" : undefined}
        >
          {String(display).padStart(2, "0")}
        </button>
        <p className={styles.status}>
          {pool.length === 0
            ? "本轮已全部点完"
            : spinning
              ? "抽选中…"
              : current
                ? `请学号 ${current} 号同学 · 点击学号可计分`
                : "按空格或点击按钮开始"}
        </p>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primary}
            onClick={draw}
            disabled={spinning || pool.length === 0}
          >
            {spinning ? "滚动中" : "再点一次"}
          </button>
          <button type="button" className={styles.ghost} onClick={resetRound}>
            重置本轮
          </button>
          <button type="button" className={styles.ghost} onClick={clearScores}>
            清空分数
          </button>
        </div>
        <p className={styles.meta}>
          剩余 <strong>{remaining}</strong> 人 · 已点 <strong>{picked.length}</strong> 人
        </p>
      </div>

      <aside className={styles.side}>
        <div className={styles.sideBlock}>
          <h2>已点学号</h2>
          <p className={styles.sideHint}>点击学号加减分</p>
          <div className={styles.chips}>
            {picked.length === 0 && <span className={styles.empty}>还没有点过</span>}
            {picked.map((n) => (
              <button
                key={n}
                type="button"
                className={`${styles.chip} ${activeId === n ? styles.chipActive : ""}`}
                onClick={() => setActiveId(n)}
              >
                <span>{n}</span>
                {(scores[n] ?? 0) !== 0 && (
                  <em className={(scores[n] ?? 0) > 0 ? styles.scorePos : styles.scoreNeg}>
                    {(scores[n] ?? 0) > 0 ? `+${scores[n]}` : scores[n]}
                  </em>
                )}
              </button>
            ))}
          </div>
        </div>

        {activeId !== null && (
          <div className={styles.scorePanel}>
            <div className={styles.scoreHead}>
              <strong>{activeId} 号</strong>
              <span>
                当前{" "}
                <b className={(scores[activeId] ?? 0) >= 0 ? styles.scorePos : styles.scoreNeg}>
                  {scores[activeId] ?? 0}
                </b>{" "}
                分
              </span>
              <button type="button" className={styles.closeBtn} onClick={() => setActiveId(null)}>
                ×
              </button>
            </div>
            <div className={styles.scoreBtns}>
              {SCORE_DELTAS.filter((d) => d > 0).map((d) => (
                <button
                  key={d}
                  type="button"
                  className={styles.plus}
                  onClick={() => applyScore(activeId, d)}
                >
                  +{d}
                </button>
              ))}
            </div>
            <div className={styles.scoreBtns}>
              {SCORE_DELTAS.filter((d) => d < 0).map((d) => (
                <button
                  key={d}
                  type="button"
                  className={styles.minus}
                  onClick={() => applyScore(activeId, d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className={styles.board}>
          <h2>分数排行榜</h2>
          {ranking.length === 0 ? (
            <p className={styles.empty}>点击学号计分后出现排名</p>
          ) : (
            <ol className={styles.rankList}>
              {ranking.map((r, i) => (
                <li key={r.id} className={styles.rankItem}>
                  <span className={`${styles.rankBadge} ${i < 3 ? styles[`top${i + 1}`] : ""}`}>
                    {i + 1}
                  </span>
                  <button
                    type="button"
                    className={styles.rankId}
                    onClick={() => setActiveId(r.id)}
                  >
                    {r.id} 号
                  </button>
                  <strong className={r.score > 0 ? styles.scorePos : styles.scoreNeg}>
                    {r.score > 0 ? `+${r.score}` : r.score}
                  </strong>
                </li>
              ))}
            </ol>
          )}
        </div>
      </aside>
    </div>
  );
}
