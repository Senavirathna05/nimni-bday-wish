import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, Sparkles } from "@react-three/drei";
import * as THREE from "three";

type Props = { reducedMotion: boolean; onReady: () => void; complete: boolean };
function Universe({ reducedMotion, onReady, complete }: Props) {
  const moon = useRef<THREE.Group>(null);
  const hearts = useRef<THREE.Group>(null);
  const ready = useRef(false);
  const { size, viewport } = useThree();
  const moonScale = size.width < 640 ? 0.55 : 0.85;
  const moonX = Math.min(2.8, viewport.width * 0.34);
  const colors = useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    return { pearl: css.getPropertyValue("--sky-pearl").trim(), pink: css.getPropertyValue("--sky-pink").trim(), moon: css.getPropertyValue("--sky-moon").trim() };
  }, []);
  const shapes = useMemo(() => {
    const crescent = new THREE.Shape();
    crescent.moveTo(0.45, 1.2);
    crescent.bezierCurveTo(-1.3, 1.3, -1.65, -0.75, -0.35, -1.15);
    crescent.bezierCurveTo(0.3, -1.4, 0.8, -0.95, 0.95, -0.5);
    crescent.bezierCurveTo(-0.5, -0.95, -0.9, 0.65, 0.45, 1.2);
    const heart = new THREE.Shape();
    heart.moveTo(0, 0.12); heart.bezierCurveTo(-0.3, 0.5, -0.65, 0.14, 0, -0.5); heart.bezierCurveTo(0.65, 0.14, 0.3, 0.5, 0, 0.12);
    return { crescent: new THREE.ExtrudeGeometry(crescent, { depth: 0.12, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.035, bevelThickness: 0.035, curveSegments: 40 }), heart: new THREE.ShapeGeometry(heart) };
  }, []);
  useEffect(() => () => { shapes.crescent.dispose(); shapes.heart.dispose(); }, [shapes]);
  useFrame(state => {
    if (!ready.current) { ready.current = true; onReady(); }
    if (reducedMotion) return;
    if (moon.current) { moon.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.16; moon.current.position.y = 1.1 + Math.sin(state.clock.elapsedTime * 0.5) * 0.07; }
    if (hearts.current) hearts.current.children.forEach((child, i) => {
      child.position.y = ((state.clock.elapsedTime * (complete ? 0.2 : 0.09) + i * 0.6) % 6) - 3;
      child.rotation.z = Math.sin(state.clock.elapsedTime * 0.45 + i) * 0.3;
    });
  });
  return <>
    <ambientLight intensity={1.4} />
    <directionalLight position={[3, 4, 5]} intensity={2} color={colors.pearl} />
    <Environment resolution={32}><Lightformer intensity={3} color={colors.pearl} position={[0, 4, 3]} scale={[8, 8, 1]} /><Lightformer intensity={2} color={colors.pink} position={[-3, 0, 3]} scale={[5, 5, 1]} /></Environment>
    <group ref={moon} position={[moonX, 1.1, -2]} scale={moonScale} rotation={[0, 0, -0.28]}>
      <mesh geometry={shapes.crescent}><meshPhysicalMaterial color={colors.moon} emissive={colors.moon} emissiveIntensity={0.4} roughness={0.2} metalness={0.15} clearcoat={1} /></mesh>
    </group>
    <group ref={hearts}>{Array.from({ length: 20 }, (_, i) => <mesh key={i} geometry={shapes.heart} position={[Math.sin(i * 2.4) * 4.5, i * 0.3 - 3, -1 - (i % 5)]} scale={0.06 + (i % 3) * 0.025}><meshBasicMaterial color={i % 2 ? colors.pearl : colors.pink} transparent opacity={0.6} side={THREE.DoubleSide} /></mesh>)}</group>
    <Sparkles count={180} scale={[12, 9, 6]} size={3} speed={reducedMotion ? 0 : 0.18} color={colors.pearl} />
    <Sparkles count={65} scale={[9, 7, 4]} size={5} speed={reducedMotion ? 0 : 0.1} color={colors.pink} />
  </>;
}

export default function LoveSky3D(props: Props) {
  return <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 8], fov: 45 }} gl={{ antialias: true, alpha: true }}><Universe {...props} /></Canvas>;
}