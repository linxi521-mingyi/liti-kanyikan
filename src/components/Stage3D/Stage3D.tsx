import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Grid, ContactShadows } from "@react-three/drei";
import { Suspense, useEffect, useRef } from "react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { OrthoView } from "../../app/types";
import { OrientationMarks } from "../../geometry/solids";
import { useApp } from "../../app/AppContext";

type Stage3DProps = {
  children: React.ReactNode;
  ortho?: OrthoView;
  showMarks?: boolean;
  showGrid?: boolean;
  showAxes?: boolean;
  cameraDistance?: number;
  markScale?: number;
  onAngles?: (az: number, el: number) => void;
};

const ORTHO_POS: Record<Exclude<OrthoView, "free">, [number, number, number]> = {
  front: [0, 0.8, 7],
  left: [-7, 0.8, 0],
  top: [0, 8, 0.01],
  oblique: [5.2, 3.6, 5.2],
};

function AxisBar({
  dir,
  color,
}: {
  dir: [number, number, number];
  color: string;
}) {
  const len = 2.2;
  const mid: [number, number, number] = [
    dir[0] * len * 0.5,
    dir[1] * len * 0.5,
    dir[2] * len * 0.5,
  ];
  const isY = dir[1] === 1;
  const isZ = dir[2] === 1;
  return (
    <group>
      <mesh
        position={mid}
        rotation={isY ? [0, 0, 0] : isZ ? [Math.PI / 2, 0, 0] : [0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.025, 0.025, len, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh
        position={[dir[0] * len, dir[1] * len, dir[2] * len]}
        rotation={isY ? [0, 0, 0] : isZ ? [Math.PI / 2, 0, 0] : [0, 0, -Math.PI / 2]}
      >
        <coneGeometry args={[0.08, 0.22, 10]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

function AxisHelper() {
  return (
    <group position={[-2.7, -1.05, -2.7]}>
      <AxisBar dir={[1, 0, 0]} color="#c45c3e" />
      <AxisBar dir={[0, 1, 0]} color="#2faf6e" />
      <AxisBar dir={[0, 0, 1]} color="#3d6ea8" />
    </group>
  );
}

function AngleReporter({ onAngles }: { onAngles?: (az: number, el: number) => void }) {
  const { camera } = useThree();
  const last = useRef({ az: 999, el: 999 });
  useFrame(() => {
    if (!onAngles) return;
    const x = camera.position.x;
    const y = camera.position.y;
    const z = camera.position.z;
    const az = Math.round((Math.atan2(x, z) * 180) / Math.PI);
    const el = Math.round((Math.atan2(y, Math.hypot(x, z)) * 180) / Math.PI);
    if (az !== last.current.az || el !== last.current.el) {
      last.current = { az, el };
      onAngles(az, el);
    }
  });
  return null;
}

export function Stage3D({
  children,
  ortho = "free",
  showMarks = true,
  showGrid = true,
  showAxes = true,
  cameraDistance = 6.5,
  markScale = 1,
  onAngles,
}: Stage3DProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { projection } = useApp();

  useEffect(() => {
    const c = controlsRef.current;
    if (!c) return;
    if (ortho === "free") {
      c.enableRotate = true;
      c.enablePan = true;
      return;
    }
    const pos = ORTHO_POS[ortho];
    c.object.position.set(...pos);
    c.target.set(0, 0, 0);
    c.object.up.set(0, 1, 0);
    c.object.lookAt(0, 0, 0);
    c.enableRotate = ortho === "oblique";
    c.update();
  }, [ortho]);

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{
        position: [cameraDistance * 0.85, cameraDistance * 0.55, cameraDistance],
        fov: 42,
        near: 0.1,
        far: 80,
      }}
      gl={{ antialias: true }}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      onDoubleClick={() => {
        const c = controlsRef.current;
        if (!c) return;
        c.object.position.set(
          cameraDistance * 0.85,
          cameraDistance * 0.55,
          cameraDistance,
        );
        c.target.set(0, 0, 0);
        c.update();
      }}
    >
      <color attach="background" args={[projection ? "#e8f0ee" : "#d5ebe8"]} />
      <fog attach="fog" args={[projection ? "#e8f0ee" : "#d5ebe8", 16, 30]} />
      <ambientLight intensity={0.92} />
      <directionalLight castShadow position={[6, 9, 5]} intensity={1.4} />
      <directionalLight position={[-5, 3, -3]} intensity={0.4} />
      <pointLight position={[0, 4, 2]} intensity={0.3} color="#efc15a" />

      <Suspense fallback={null}>
        <group>{children}</group>
        {showMarks && <OrientationMarks scale={markScale} />}
        {showAxes && !projection && <AxisHelper />}
        {showGrid && (
          <Grid
            args={[12, 12]}
            cellSize={0.5}
            sectionSize={2}
            cellColor={projection ? "#7f9a9e" : "#9dbdb8"}
            sectionColor={projection ? "#45666c" : "#5f8f8a"}
            fadeDistance={18}
            position={[0, -1.2, 0]}
          />
        )}
        <ContactShadows position={[0, -1.18, 0]} opacity={0.28} scale={14} blur={2.2} far={6} />
      </Suspense>

      <AngleReporter onAngles={onAngles} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.1}
        minDistance={3}
        maxDistance={16}
        target={[0, 0, 0]}
      />
    </Canvas>
  );
}
