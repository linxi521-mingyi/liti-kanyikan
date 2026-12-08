import { useEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Stage3D } from "../../components/Stage3D/Stage3D";
import { StageFrame } from "../../components/ui/StageFrame";
import panel from "../../components/ui/Panel.module.css";
import { SolidMesh } from "../../geometry/solids";
import type { SolidKind } from "../../app/types";
import styles from "./CrossSection.module.css";

const SECTION_SOLIDS: { id: SolidKind; label: string }[] = [
  { id: "cube", label: "正方体" },
  { id: "cuboid", label: "长方体" },
  { id: "cylinder", label: "圆柱" },
  { id: "cone", label: "圆锥" },
  { id: "sphere", label: "球" },
  { id: "triPrism", label: "三棱柱" },
];

export function CrossSection() {
  const [kind, setKind] = useState<SolidKind>("cube");
  const [yaw, setYaw] = useState(0);
  const [pitch, setPitch] = useState(90);
  const [cut, setCut] = useState(50);

  const shapeName = useMemo(
    () => describeSection(kind, yaw, pitch, cut),
    [kind, yaw, pitch, cut],
  );

  const plane = useMemo(() => {
    const normal = new THREE.Vector3(0, 1, 0);
    const yawR = (yaw * Math.PI) / 180;
    const pitchR = ((90 - pitch) * Math.PI) / 180;
    normal.applyAxisAngle(new THREE.Vector3(1, 0, 0), pitchR);
    normal.applyAxisAngle(new THREE.Vector3(0, 1, 0), yawR);
    normal.normalize();
    const offset = ((cut - 50) / 50) * 1.2;
    return { normal, constant: -offset };
  }, [yaw, pitch, cut]);

  return (
    <div className={panel.layout}>
      <aside className={panel.side}>
        <div className={panel.card}>
          <h2>截面剖开</h2>
          <p>用一个平面切开立体，断面用橙色标出。拖动滑块改变刀口方向与位置。</p>

          <label className={panel.label} htmlFor="sec-solid">
            立体图形
          </label>
          <select
            id="sec-solid"
            className={panel.select}
            value={kind}
            onChange={(e) => setKind(e.target.value as SolidKind)}
          >
            {SECTION_SOLIDS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className={panel.card}>
          <label className={panel.label} htmlFor="yaw">
            刀口方向 {yaw}°
          </label>
          <input
            id="yaw"
            className={panel.slider}
            type="range"
            min={0}
            max={360}
            value={yaw}
            onChange={(e) => setYaw(Number(e.target.value))}
          />
          <div className={panel.row}>
            <button
              type="button"
              className={panel.btn}
              onClick={() => setYaw((v) => Math.max(0, v - 15))}
            >
              −15°
            </button>
            <button
              type="button"
              className={panel.btn}
              onClick={() => setYaw((v) => Math.min(360, v + 15))}
            >
              +15°
            </button>
          </div>

          <label className={panel.label} htmlFor="pitch" style={{ marginTop: 12 }}>
            刀口倾角 {pitch}°
          </label>
          <input
            id="pitch"
            className={panel.slider}
            type="range"
            min={0}
            max={90}
            value={pitch}
            onChange={(e) => setPitch(Number(e.target.value))}
          />

          <label className={panel.label} htmlFor="cut" style={{ marginTop: 12 }}>
            切到哪儿 {cut}%
          </label>
          <input
            id="cut"
            className={panel.slider}
            type="range"
            min={5}
            max={95}
            value={cut}
            onChange={(e) => setCut(Number(e.target.value))}
          />

          <div className={panel.row} style={{ marginTop: 12 }}>
            <button
              type="button"
              className={`${panel.btn} ${panel.btnPrimary}`}
              onClick={() => {
                setYaw(0);
                setPitch(90);
                setCut(50);
              }}
            >
              水平切
            </button>
            <button
              type="button"
              className={panel.btn}
              onClick={() => {
                setYaw(0);
                setPitch(0);
                setCut(50);
              }}
            >
              竖直切
            </button>
            {kind === "cube" && (
              <button
                type="button"
                className={panel.btn}
                onClick={() => {
                  setYaw(45);
                  setPitch(55);
                  setCut(50);
                }}
              >
                截正六边形
              </button>
            )}
          </div>
        </div>

        <div className={panel.card}>
          <div className={styles.shapeBadge}>截面形状：{shapeName}</div>
          {kind === "sphere" && (
            <p className={panel.hint} style={{ marginTop: 10 }}>
              课堂金句：球无论怎么切，截面都是<strong>圆</strong>。
            </p>
          )}
        </div>
      </aside>

      <StageFrame label="截面剖开演示台">
        <Stage3D showMarks={false}>
          <SectionedSolid kind={kind} plane={plane} />
        </Stage3D>
      </StageFrame>
    </div>
  );
}

function SectionedSolid({
  kind,
  plane,
}: {
  kind: SolidKind;
  plane: { normal: THREE.Vector3; constant: number };
}) {
  const clipPlanes = useMemo(() => {
    return [new THREE.Plane(plane.normal.clone(), plane.constant)];
  }, [plane]);

  const quat = useMemo(() => {
    return new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      plane.normal.clone().normalize(),
    );
  }, [plane.normal]);

  const pos = useMemo(() => {
    return plane.normal.clone().multiplyScalar(-plane.constant);
  }, [plane]);

  return (
    <group>
      <EnableClipping />
      <ClippedSolid kind={kind} planes={clipPlanes} />
      <mesh position={pos} quaternion={quat}>
        <circleGeometry args={[1.6, 64]} />
        <meshStandardMaterial
          color="#e07a3d"
          transparent
          opacity={0.55}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function EnableClipping() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    gl.localClippingEnabled = true;
    return () => {
      gl.localClippingEnabled = false;
    };
  }, [gl]);
  return null;
}

function ClippedSolid({
  kind,
  planes,
}: {
  kind: SolidKind;
  planes: THREE.Plane[];
}) {
  const color: Record<SolidKind, string> = {
    cube: "#1a6b7a",
    cuboid: "#2a7d6f",
    cylinder: "#3a8a9a",
    cone: "#e07a3d",
    triPrism: "#4a7c59",
    triPyramid: "#c45c3e",
    sphere: "#3d6ea8",
  };

  const mat = {
    color: color[kind],
    roughness: 0.4,
    clippingPlanes: planes,
    clipShadows: true,
    side: THREE.DoubleSide,
  };

  if (kind === "cube") {
    return (
      <mesh castShadow>
        <boxGeometry args={[2, 2, 2]} />
        <meshStandardMaterial {...mat} />
      </mesh>
    );
  }
  if (kind === "cuboid") {
    return (
      <mesh castShadow>
        <boxGeometry args={[2.4, 1.6, 1.8]} />
        <meshStandardMaterial {...mat} />
      </mesh>
    );
  }
  if (kind === "cylinder") {
    return (
      <mesh castShadow>
        <cylinderGeometry args={[1, 1, 2.2, 48]} />
        <meshStandardMaterial {...mat} />
      </mesh>
    );
  }
  if (kind === "cone") {
    return (
      <mesh castShadow>
        <coneGeometry args={[1.1, 2.2, 48]} />
        <meshStandardMaterial {...mat} />
      </mesh>
    );
  }
  if (kind === "sphere") {
    return (
      <mesh castShadow>
        <sphereGeometry args={[1.25, 48, 32]} />
        <meshStandardMaterial {...mat} />
      </mesh>
    );
  }
  return <SolidMesh kind={kind} mode="ghost" />;
}

function describeSection(
  kind: SolidKind,
  yaw: number,
  pitch: number,
  cut: number,
): string {
  if (kind === "sphere") return "圆";

  const nearHorizontal = pitch > 75;
  const nearVertical = pitch < 20;
  const diagonal = pitch > 35 && pitch < 70;

  if (kind === "cube" || kind === "cuboid") {
    if (nearHorizontal) return "正方形 / 矩形";
    if (nearVertical) return cut > 20 && cut < 80 ? "矩形" : "矩形（靠边）";
    if (
      Math.abs((yaw % 90) - 45) < 12 &&
      pitch > 48 &&
      pitch < 62 &&
      cut > 40 &&
      cut < 60
    ) {
      return kind === "cube" ? "正六边形（近似）" : "六边形";
    }
    if (diagonal) return "三角形 / 五边形 / 六边形";
    return "多边形截面";
  }

  if (kind === "cylinder") {
    if (nearHorizontal) return "圆";
    if (nearVertical) return "矩形";
    return "椭圆";
  }

  if (kind === "cone") {
    if (nearHorizontal && cut > 30) return "圆";
    if (nearVertical) return "等腰三角形";
    if (diagonal) return "椭圆";
    return "圆 / 椭圆 / 三角形";
  }

  if (kind === "triPrism") {
    if (nearHorizontal) return "三角形";
    if (nearVertical) return "矩形 / 平行四边形";
    return "三角形 / 四边形 / 五边形";
  }

  return "截面";
}
