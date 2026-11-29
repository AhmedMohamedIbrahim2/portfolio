'use client';

import {Canvas, useFrame} from '@react-three/fiber';
import {Float, RoundedBox, Grid, ContactShadows} from '@react-three/drei';
import {useRef, useMemo} from 'react';
import * as THREE from 'three';

const BARS: {x: number; z: number; h: number; color: string}[] = [
  {x: -1.5, z: 0, h: 1.1, color: '#e8632b'},
  {x: -0.5, z: 0.2, h: 1.9, color: '#2f6f6a'},
  {x: 0.5, z: -0.1, h: 1.4, color: '#e8632b'},
  {x: 1.5, z: 0.1, h: 2.4, color: '#c7531f'},
  {x: -1.0, z: 1.1, h: 0.8, color: '#2f6f6a'},
  {x: 0.0, z: 1.2, h: 1.6, color: '#e8632b'},
  {x: 1.0, z: 1.0, h: 1.2, color: '#2f6f6a'},
];

function Bars() {
  const group = useRef<THREE.Group>(null);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const mouse = useRef({x: 0, y: 0});

  useMemo(() => {
    meshes.current = BARS.map(() => null);
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (group.current) {
      const targetX = (state.pointer.y * Math.PI) / 24;
      const targetY = (state.pointer.x * Math.PI) / 10;
      group.current.rotation.x += (targetX - group.current.rotation.x) * 0.05;
      group.current.rotation.y += (targetY - group.current.rotation.y) * 0.05;
    }
    meshes.current.forEach((m, i) => {
      if (!m) return;
      const base = BARS[i].h;
      m.scale.y = base * (1 + Math.sin(t * 1.4 + i * 0.9) * 0.06);
    });
    void mouse;
  });

  return (
    <group ref={group} position={[0, -0.6, 0]}>
      {BARS.map((b, i) => (
        <Float key={i} speed={1.4} rotationIntensity={0.15} floatIntensity={0.5}>
          <RoundedBox
            ref={(el) => {
              meshes.current[i] = el;
            }}
            args={[0.55, b.h, 0.55]}
            radius={0.06}
            smoothness={4}
            position={[b.x, b.h / 2, b.z]}
          >
            <meshStandardMaterial color={b.color} roughness={0.35} metalness={0.1} />
          </RoundedBox>
        </Float>
      ))}
      <Grid
        args={[8, 8]}
        cellSize={0.5}
        cellColor="#3a342c"
        sectionSize={2}
        sectionColor="#4a443a"
        fadeDistance={9}
        fadeStrength={2}
        position={[0, 0.001, 0.5]}
      />
      <ContactShadows position={[0, 0, 0.5]} opacity={0.35} blur={2.4} scale={10} far={4} color="#000000" />
    </group>
  );
}

export function Hero3D() {
  return (
    <div className="h-[320px] w-full md:h-[420px]" aria-hidden>
      <Canvas camera={{position: [0, 2.2, 5.2], fov: 42}} dpr={[1, 2]}>
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 6, 4]} intensity={1.4} />
        <directionalLight position={[-4, 3, -2]} intensity={0.4} color="#e8632b" />
        <Bars />
      </Canvas>
    </div>
  );
}
