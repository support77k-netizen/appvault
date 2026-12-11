"use client";

import { Suspense, useEffect, useState, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Float, RoundedBox, Sparkles } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

const screenSets = [
  { base: "#111b2b", accent: "#8b7cff", secondary: "#55d7c8" },
  { base: "#17251f", accent: "#56c7a1", secondary: "#f5b66e" },
  { base: "#20192e", accent: "#e09b76", secondary: "#9b89f4" },
  { base: "#172034", accent: "#6e9cf3", secondary: "#73d9d1" },
];

function PhoneModel({ screenIndex }: { screenIndex: number }) {
  const group = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  const theme = screenSets[screenIndex % screenSets.length];

  useFrame((state, delta) => {
    if (!group.current) return;
    const idleY = Math.sin(state.clock.elapsedTime * 0.23) * 0.16;
    const targetY = idleY + pointer.x * 0.12;
    const targetX = -pointer.y * 0.09;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 2.5, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 2.5, delta);
  });

  return (
    <group ref={group} rotation={[0.02, -0.28, -0.04]}>
      <RoundedBox args={[2.18, 4.18, 0.2]} radius={0.27} smoothness={8} castShadow receiveShadow>
        <meshStandardMaterial color="#252c3c" metalness={0.8} roughness={0.23} />
      </RoundedBox>
      <RoundedBox args={[2.05, 4.05, 0.06]} radius={0.24} smoothness={8} position={[0, 0, 0.1]}>
        <meshStandardMaterial color="#0a0d15" metalness={0.15} roughness={0.44} />
      </RoundedBox>
      <RoundedBox args={[1.86, 3.82, 0.035]} radius={0.2} smoothness={8} position={[0, 0, 0.145]}>
        <meshStandardMaterial color={theme.base} roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[0.52, 0.12, 0.024]} radius={0.06} smoothness={6} position={[0, 1.79, 0.17]}>
        <meshStandardMaterial color="#05070b" roughness={0.3} />
      </RoundedBox>
      <mesh position={[0.38, 1.79, 0.19]}>
        <circleGeometry args={[0.035, 20]} />
        <meshBasicMaterial color="#182538" />
      </mesh>

      <RoundedBox args={[1.46, 0.63, 0.025]} radius={0.12} smoothness={5} position={[0, 1.05, 0.19]}>
        <meshStandardMaterial color={theme.accent} roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[0.55, 0.11, 0.018]} radius={0.05} smoothness={4} position={[-0.36, 1.12, 0.21]}>
        <meshBasicMaterial color="#f7f6ff" />
      </RoundedBox>
      <RoundedBox args={[0.91, 0.07, 0.018]} radius={0.035} smoothness={4} position={[-0.19, 0.92, 0.21]}>
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55} />
      </RoundedBox>

      {[-0.43, 0.11, 0.65].map((y, index) => (
        <group key={y} position={[0, y, 0.19]}>
          <RoundedBox args={[1.46, 0.42, 0.022]} radius={0.085} smoothness={5}>
            <meshStandardMaterial color="#263247" roughness={0.75} />
          </RoundedBox>
          <RoundedBox args={[0.24, 0.24, 0.024]} radius={0.06} smoothness={5} position={[-0.52, 0, 0.025]}>
            <meshStandardMaterial color={index % 2 === 0 ? theme.secondary : theme.accent} roughness={0.5} />
          </RoundedBox>
          <RoundedBox args={[0.64, 0.055, 0.02]} radius={0.025} smoothness={4} position={[0.12, 0.075, 0.025]}>
            <meshBasicMaterial color="#e9edf8" transparent opacity={0.78} />
          </RoundedBox>
          <RoundedBox args={[0.43, 0.045, 0.02]} radius={0.02} smoothness={4} position={[0.015, -0.075, 0.025]}>
            <meshBasicMaterial color="#aeb9cc" transparent opacity={0.55} />
          </RoundedBox>
        </group>
      ))}

      <RoundedBox args={[1.45, 0.42, 0.022]} radius={0.1} smoothness={5} position={[0, -1.34, 0.19]}>
        <meshStandardMaterial color={theme.secondary} roughness={0.48} />
      </RoundedBox>
      <RoundedBox args={[0.75, 0.07, 0.018]} radius={0.035} smoothness={4} position={[0, -1.34, 0.215]}>
        <meshBasicMaterial color="#071017" transparent opacity={0.6} />
      </RoundedBox>

      <mesh position={[-1.09, 0.72, 0]}>
        <boxGeometry args={[0.035, 0.42, 0.08]} />
        <meshStandardMaterial color="#646d7d" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[1.09, 0.86, 0]}>
        <boxGeometry args={[0.035, 0.3, 0.08]} />
        <meshStandardMaterial color="#646d7d" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

function SceneContent({ screenIndex }: { screenIndex: number }) {
  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} castShadow />
      <pointLight position={[-4, -2, 3]} intensity={35} color="#6d65ed" />
      <pointLight position={[3, 1, -2]} intensity={25} color="#4fd4c4" />
      <Float speed={0.8} rotationIntensity={0.035} floatIntensity={0.2}>
        <PhoneModel screenIndex={screenIndex} />
      </Float>
      <Sparkles count={28} scale={[5.2, 5.2, 3.2]} size={1.5} speed={0.16} opacity={0.42} color="#b7b0ff" />
      <ContactShadows position={[0, -2.5, 0]} opacity={0.4} scale={5} blur={2.8} far={4} />
    </>
  );
}

export default function HeroPhoneScene() {
  const prefersReducedMotion = useReducedMotion();
  const [liteMode, setLiteMode] = useState(true);
  const [screenIndex, setScreenIndex] = useState(0);

  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const weakDevice = (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 4);
    const noWebgl = !document.createElement("canvas").getContext("webgl2");
    setLiteMode(Boolean(prefersReducedMotion || weakDevice || noWebgl));
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (liteMode) return;
    const interval = window.setInterval(() => setScreenIndex((current) => (current + 1) % screenSets.length), 2600);
    return () => window.clearInterval(interval);
  }, [liteMode]);

  if (liteMode) {
    return (
      <div className="static-device-wrap" aria-hidden="true">
        <div className="static-device">
          <div className="static-device-camera" />
          <div className="static-screen">
            <div className="static-screen-feature" />
            <div className="static-screen-row"><i /><span /><b /></div>
            <div className="static-screen-row"><i /><span /><b /></div>
            <div className="static-screen-row"><i /><span /><b /></div>
            <div className="static-screen-bottom" />
          </div>
        </div>
        <div className="static-orbit orbit-one" />
        <div className="static-orbit orbit-two" />
      </div>
    );
  }

  return (
    <div className="scene-canvas" aria-hidden="true">
      <Canvas camera={{ position: [0, 0, 7.4], fov: 34 }} dpr={[1, 1.4]} gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}>
        <Suspense fallback={null}><SceneContent screenIndex={screenIndex} /></Suspense>
      </Canvas>
    </div>
  );
}
