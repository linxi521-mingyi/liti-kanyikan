import { useApp } from "../../app/AppContext";
import { MODULES, type ModuleId } from "../../app/types";
import styles from "./Shell.module.css";

export function Shell({ children }: { children: React.ReactNode }) {
  const { module, setModule, projection, toggleProjection } = useApp();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.brand}
          onClick={() => setModule("home")}
          aria-label="回到大厅"
        >
          <svg className={styles.brandMark} viewBox="0 0 64 64" aria-hidden>
            <rect width="64" height="64" rx="12" fill="#0B3D4A" />
            <path
              d="M32 10 L52 22 L52 42 L32 54 L12 42 L12 22 Z"
              stroke="#F2C14E"
              strokeWidth="3"
              fill="#1A6B7A"
              opacity="0.9"
            />
            <path
              d="M32 10 L32 54 M12 22 L52 42 M52 22 L12 42"
              stroke="#E8F4F2"
              strokeWidth="1.5"
              opacity="0.7"
            />
          </svg>
          <span className={styles.brandText}>立体看一看</span>
        </button>

        <nav className={styles.nav} aria-label="教学模块">
          {MODULES.filter((m) => m.id !== "home").map((m) => (
            <button
              key={m.id}
              type="button"
              className={`${styles.navBtn} ${module === m.id ? styles.navBtnActive : ""}`}
              onClick={() => setModule(m.id as ModuleId)}
            >
              {m.label}
              <span className={styles.shortcut}>{m.shortcut}</span>
            </button>
          ))}
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            className={`${styles.projBtn} ${projection ? styles.projBtnOn : ""}`}
            onClick={toggleProjection}
            title="快捷键 P"
          >
            {projection ? "投影模式 · 开" : "投影模式"}
          </button>
        </div>
      </header>
      <main className={styles.main}>{children}</main>
      <footer className={styles.footer}>
        <p className={styles.copy}>
          Copyright © {new Date().getFullYear()} 林夕 · 版权所有
        </p>
        <p className={styles.copySub}>
          「立体看一看」教学演示站点所涉界面设计与教学内容，其知识产权归林夕所有；未经许可，不得擅自复制、转载或用于商业用途。
        </p>
      </footer>
    </div>
  );
}
