import type { ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { Float, OrbitControls, ContactShadows } from "@react-three/drei";
import { useApp } from "../../app/AppContext";
import { SolidMesh } from "../../geometry/solids";
import type { ModuleId } from "../../app/types";
import { GeoBackdrop } from "../../components/decor/GeoBackdrop";
import {
  IconViews,
  IconStack,
  IconRoll,
} from "../../components/decor/ModuleIcons";
import styles from "./Home.module.css";

const CARDS: {
  id: ModuleId;
  title: string;
  desc: string;
  Icon: (p: { className?: string }) => ReactNode;
}[] = [
  {
    id: "lab",
    title: "几何演示",
    desc: "三视图 · 展开图 · 截面，一块黑板全搞定",
    Icon: IconViews,
  },
  {
    id: "stack",
    title: "方块堆叠",
    desc: "搭积木，三视图同步变化",
    Icon: IconStack,
  },
  {
    id: "rollcall",
    title: "随机点名",
    desc: "学号 1–66，课堂趣味抽选",
    Icon: IconRoll,
  },
];

function HeroScene() {
  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: [5.2, 3.2, 5.4], fov: 38 }}
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#cfe4e1"]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 3]} intensity={1.35} castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.35} />

      <Float speed={1.35} rotationIntensity={0.4} floatIntensity={0.5}>
        <group position={[0, 0.35, 0]} rotation={[0.15, 0.55, 0]}>
          <SolidMesh kind="cube" mode="ghost" />
        </group>
      </Float>
      <Float speed={1.1} rotationIntensity={0.55} floatIntensity={0.45}>
        <group position={[2.35, 0.1, -0.55]} scale={0.68}>
          <SolidMesh kind="cone" />
        </group>
      </Float>
      <Float speed={1.55} rotationIntensity={0.3} floatIntensity={0.6}>
        <group position={[-2.15, 0.05, 0.4]} scale={0.62}>
          <SolidMesh kind="cylinder" />
        </group>
      </Float>
      <Float speed={0.95} rotationIntensity={0.45} floatIntensity={0.35}>
        <group position={[1.55, 1.35, 1.1]} scale={0.42}>
          <SolidMesh kind="sphere" />
        </group>
      </Float>
      <Float speed={1.25} rotationIntensity={0.5} floatIntensity={0.4}>
        <group position={[-1.45, 1.15, -1.05]} scale={0.48}>
          <SolidMesh kind="triPyramid" />
        </group>
      </Float>

      <ContactShadows position={[0, -1.15, 0]} opacity={0.35} scale={12} blur={2.4} far={5} />
      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.55} />
    </Canvas>
  );
}

export function Home() {
  const { setModule } = useApp();

  return (
    <div className={styles.page}>
      <GeoBackdrop dense />

      <section className={styles.hero}>
        <div className={styles.copy}>
          <span className={styles.eyebrow}>七年级 · 几何图形初步</span>
          <h1 className={styles.brand}>立体看一看</h1>
          <p className={styles.lead}>
            仿课堂几何演示板：一处看清三视图、展开与截面。拖动、剖切、堆叠——把空间想象搬上讲台。
          </p>
          <div className={styles.ctaRow}>
            <button type="button" className={styles.cta} onClick={() => setModule("lab")}>
              进入几何演示
            </button>
            <button
              type="button"
              className={`${styles.cta} ${styles.ctaGhost}`}
              onClick={() => setModule("rollcall")}
            >
              先来点名
            </button>
          </div>
          <div className={styles.miniShapes} aria-hidden>
            <span className={styles.chip}>正方体</span>
            <span className={styles.chip}>圆柱</span>
            <span className={styles.chip}>圆锥</span>
            <span className={styles.chip}>棱柱</span>
            <span className={styles.chip}>球</span>
          </div>
        </div>

        <div className={styles.visual}>
          <div className={styles.visualGlow} />
          <div className={styles.visualFrame}>
            <HeroScene />
          </div>
          <div className={styles.visualCaption}>
            <span className={styles.dotFront} /> 前
            <span className={styles.dotTop} /> 上
            <em>左选图形 · 中旋转观察 · 右展开剖切</em>
          </div>
        </div>
      </section>

      <section className={styles.gallery}>
        <div className={styles.galleryHead}>
          <h2>课堂上的三个入口</h2>
          <p>几何演示台把三视图、展开图、截面收在同一页，投影更省事</p>
        </div>
        <div className={styles.modules} style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
          {CARDS.map((c, i) => (
            <button
              key={c.id}
              type="button"
              className={styles.modCard}
              style={{ animationDelay: `${0.08 * i}s` }}
              onClick={() => setModule(c.id)}
            >
              <c.Icon className={styles.modIcon} />
              <div>
                <strong>{c.title}</strong>
                <span>{c.desc}</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
