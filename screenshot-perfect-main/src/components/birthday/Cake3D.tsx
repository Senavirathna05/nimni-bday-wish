import { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";

// 3D material colours mirror the brand palette in styles.css
const C = {
  pink: "#F4AFC6",
  softPink: "#F8C8DC",
  rose: "#EFA3BE",
  white: "#FFFFFF",
  cream: "#FFF5F8",
  pearl: "#FFF8FB",
  gold: "#F3D38B",
  flame: "#FFC86B",
  flameCore: "#FFF4D6",
};

const TIERS = [
  { r: 1.75, h: 0.9, color: C.pink },
  { r: 1.4, h: 0.8, color: C.cream },
  { r: 1.1, h: 0.7, color: C.softPink },
];
const PLATE_H = 0.08;
const TOP_Y = PLATE_H + TIERS.reduce((s, t) => s + t.h, 0);
const CANDLE_H = 0.42;

function candlePositions(): [number, number][] {
  const out: [number, number][] = [[0, 0]];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    out.push([Math.cos(a) * 0.45, Math.sin(a) * 0.45]);
  }
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2;
    out.push([Math.cos(a) * 0.85, Math.sin(a) * 0.85]);
  }
  return out;
}

function PearlRing({ radius, y }: { radius: number; y: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = Math.floor((Math.PI * 2 * radius) / 0.085);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    if (!ref.current) return;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [count, radius, y, dummy]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.04, 12, 12]} />
      <meshStandardMaterial color={C.pearl} roughness={0.15} metalness={0.3} />
    </instancedMesh>
  );
}

function Rose({ position, color, scale = 1 }: { position: [number, number, number]; color: string; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh>
        <sphereGeometry args={[0.13, 20, 20]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.1, -0.03, Math.sin(a) * 0.1]} rotation={[0, -a, 0.6]}>
            <sphereGeometry args={[0.1, 14, 14, 0, Math.PI]} />
            <meshStandardMaterial color={color} roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
}

function Candle({ x, z, index, blown }: { x: number; z: number; index: number; blown: boolean }) {
  const flame = useRef<THREE.Group>(null);
  const smoke = useRef<THREE.Mesh>(null);
  const blownAt = useRef<number | null>(null);
  const delay = index * 0.06;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (blown && blownAt.current === null) blownAt.current = t;
    if (!blown) blownAt.current = null;
    if (!flame.current) return;

    let target = 1 + Math.sin(t * 14 + index * 1.7) * 0.08 + Math.sin(t * 23 + index) * 0.05;
    let since = -1;
    if (blownAt.current !== null) {
      since = t - blownAt.current - delay;
      if (since > 0) target = 0;
    }
    const s = THREE.MathUtils.lerp(flame.current.scale.y, target, blownAt.current !== null ? 0.18 : 0.25);
    flame.current.scale.set(Math.max(0.0001, s * 0.9), Math.max(0.0001, s), Math.max(0.0001, s * 0.9));
    flame.current.rotation.z = Math.sin(t * 6 + index) * 0.06;

    if (smoke.current) {
      const mat = smoke.current.material as THREE.MeshBasicMaterial;
      if (since > 0 && since < 2.4) {
        smoke.current.visible = true;
        smoke.current.position.y = 0.08 + since * 0.35;
        smoke.current.scale.setScalar(0.6 + since * 0.9);
        mat.opacity = 0.35 * (1 - since / 2.4);
      } else {
        smoke.current.visible = false;
      }
    }
  });

  const striped = index % 2 === 0;
  return (
    <group position={[x, TOP_Y, z]}>
      <mesh position={[0, CANDLE_H / 2, 0]}>
        <cylinderGeometry args={[0.032, 0.032, CANDLE_H, 16]} />
        <meshStandardMaterial color={striped ? C.white : C.rose} roughness={0.4} />
      </mesh>
      <mesh position={[0, CANDLE_H + 0.02, 0]}>
        <cylinderGeometry args={[0.004, 0.004, 0.04, 6]} />
        <meshBasicMaterial color="#3a2a2a" />
      </mesh>
      <group position={[0, CANDLE_H + 0.03, 0]}>
        <group ref={flame}>
          <mesh position={[0, 0.06, 0]} scale={[0.04, 0.085, 0.04]}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial color={C.flame} transparent opacity={0.9} />
          </mesh>
          <mesh position={[0, 0.05, 0]} scale={[0.02, 0.045, 0.02]}>
            <sphereGeometry args={[1, 12, 12]} />
            <meshBasicMaterial color={C.flameCore} />
          </mesh>
          <mesh position={[0, 0.06, 0]} scale={0.11}>
            <sphereGeometry args={[1, 12, 12]} />
            <meshBasicMaterial color={C.flame} transparent opacity={0.12} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
        <mesh ref={smoke} visible={false} scale={0.6}>
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshBasicMaterial color="#e9dfe3" transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

function CandleLight({ blown }: { blown: boolean }) {
  const light = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    if (!light.current) return;
    const t = clock.elapsedTime;
    const target = blown ? 0 : 6 + Math.sin(t * 12) * 0.6;
    light.current.intensity = THREE.MathUtils.lerp(light.current.intensity, target, 0.05);
  });
  return <pointLight ref={light} position={[0, TOP_Y + 0.9, 0]} color={C.flame} intensity={6} distance={6} decay={1.6} />;
}

function Cake({ blown }: { blown: boolean }) {
  const candles = useMemo(candlePositions, []);
  let y = PLATE_H;
  const tiers = TIERS.map((t) => {
    const cy = y + t.h / 2;
    const base = y;
    y += t.h;
    return { ...t, cy, base, top: y };
  });

  const roses = useMemo(() => {
    const out: { p: [number, number, number]; c: string; s: number }[] = [];
    // crown around top tier edge
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.15;
      out.push({ p: [Math.cos(a) * 1.08, TOP_Y + 0.04, Math.sin(a) * 1.08], c: i % 2 ? C.white : C.rose, s: 0.9 });
    }
    // cascades on tier ledges
    const ledge1 = tiers[0]?.top ?? PLATE_H;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.5;
      out.push({ p: [Math.cos(a) * 1.58, ledge1 + 0.06, Math.sin(a) * 1.58], c: i % 2 ? C.pink : C.white, s: 1.1 });
    }
    const ledge2 = tiers[1]?.top ?? PLATE_H;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 1.1;
      out.push({ p: [Math.cos(a) * 1.25, ledge2 + 0.05, Math.sin(a) * 1.25], c: i % 2 ? C.white : C.rose, s: 1 });
    }
    return out;
  }, [tiers]);

  return (
    <group position={[0, -1.3, 0]}>
      {/* stand */}
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[0.35, 0.6, 0.6, 32]} />
        <meshStandardMaterial color={C.gold} metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, PLATE_H / 2 - 0.02, 0]}>
        <cylinderGeometry args={[2.1, 2.0, PLATE_H, 64]} />
        <meshStandardMaterial color={C.gold} metalness={0.85} roughness={0.2} />
      </mesh>

      {tiers.map((t, i) => (
        <group key={i}>
          <mesh position={[0, t.cy, 0]}>
            <cylinderGeometry args={[t.r, t.r, t.h, 64]} />
            <meshStandardMaterial color={t.color} roughness={0.45} />
          </mesh>
          <PearlRing radius={t.r + 0.01} y={t.base + 0.04} />
          <mesh position={[0, t.top, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[t.r - 0.02, 0.04, 12, 64]} />
            <meshStandardMaterial color={C.white} roughness={0.3} />
          </mesh>
          {/* hanging pearl swags */}
          {Array.from({ length: 10 }).map((_, k) => {
            const a = (k / 10) * Math.PI * 2;
            return (
              <mesh key={k} position={[Math.cos(a) * (t.r + 0.02), t.top - t.h * 0.35, Math.sin(a) * (t.r + 0.02)]}>
                <sphereGeometry args={[0.05, 12, 12]} />
                <meshStandardMaterial color={C.pearl} roughness={0.1} metalness={0.35} />
              </mesh>
            );
          })}
        </group>
      ))}

      {roses.map((r, i) => (
        <Rose key={i} position={r.p} color={r.c} scale={r.s} />
      ))}

      {candles.map(([x, z], i) => (
        <Candle key={i} x={x} z={z} index={i} blown={blown} />
      ))}
      <CandleLight blown={blown} />
    </group>
  );
}

export default function Cake3D({ blown }: { blown: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 2.4, 6.2], fov: 38 }}
      dpr={[1, 1.5]}
      performance={{ min: 0.5 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} color="#fff2f6" />
      <directionalLight position={[-5, 3, -4]} intensity={0.5} color="#f8c8dc" />
      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.35}>
        <Cake blown={blown} />
      </Float>
      <Sparkles count={40} scale={[7, 5, 7]} size={2.5} speed={0.3} color={blown ? C.gold : C.softPink} />
      <ContactShadows position={[0, -2.0, 0]} opacity={0.3} scale={8} blur={2.2} far={3} color="#c97a98" />
      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.7} minPolarAngle={Math.PI / 3.2} maxPolarAngle={Math.PI / 2.1} target={[0, 0.2, 0]} />
    </Canvas>
  );
}
