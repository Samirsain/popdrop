"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * S01 "POP Orbit" (codex.md section 11): an original chrome hangtag with a punched hole, a four-point star,
 * an orange inset and one orbit ring. Decorative only; built from procedural geometry, no external assets.
 */
const width = 1.35;
const height = 1.8;
const depth = 0.08;
const bevel = 0.04;

function tagShape() {
  const r = 0.22;
  const [x, y] = [width / 2, height / 2];
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.quadraticCurveTo(x, -y, x, -y + r);
  shape.lineTo(x, y - r);
  shape.quadraticCurveTo(x, y, x - r, y);
  shape.lineTo(-x + r, y);
  shape.quadraticCurveTo(-x, y, -x, y - r);
  shape.lineTo(-x, -y + r);
  shape.quadraticCurveTo(-x, -y, -x + r, -y);
  const hole = new THREE.Path();
  hole.absarc(0, y - 0.3, 0.12, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

function starShape(outer = 0.3, inner = 0.075) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const angle = Math.PI / 2 + (i * Math.PI) / 4;
    const radius = i % 2 ? inner : outer;
    const [px, py] = [Math.cos(angle) * radius, Math.sin(angle) * radius];
    if (i) shape.lineTo(px, py);
    else shape.moveTo(px, py);
  }
  shape.closePath();
  return shape;
}

/** Pointer drift (±10° yaw, ±6° pitch) and bounded scroll turn, damped; only renders while settling. */
function Tag({ anchor, onFirstFrame }: { anchor: RefObject<HTMLElement | null>; onFirstFrame: () => void }) {
  const group = useRef<THREE.Group>(null);
  const aim = useRef({ x: 0, y: 0, scroll: 0 });
  const drawn = useRef(false);
  const invalidate = useThree((state) => state.invalidate);
  const shapes = useMemo(() => ({ tag: tagShape(), star: starShape() }), []);

  useEffect(() => {
    // Pointer and scroll are read from the whole section, not the canvas, which takes no events.
    const target = anchor.current?.closest<HTMLElement>("section");
    if (!target) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = target.getBoundingClientRect();
      aim.current.x = ((event.clientX - box.left) / box.width - 0.5) * 2;
      aim.current.y = ((event.clientY - box.top) / box.height - 0.5) * 2;
      invalidate();
    };
    const leave = () => { aim.current.x = 0; aim.current.y = 0; invalidate(); };
    const scroll = () => {
      const box = target.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      // 0 as the section enters at the bottom of the screen, 1 as it leaves at the top.
      aim.current.scroll = Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height)));
      invalidate();
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", scroll);
    };
  }, [anchor, invalidate]);

  useFrame((_, delta) => {
    const tag = group.current;
    if (!tag) return;
    if (!drawn.current) { drawn.current = true; requestAnimationFrame(onFirstFrame); }
    const { x, y, scroll } = aim.current;
    const goal = { x: -0.18 + y * 0.1, y: 0.4 + x * 0.17 + scroll * 0.15, lift: -scroll * 0.12 };
    const ease = 1 - Math.exp(-delta * 6);
    tag.rotation.x += (goal.x - tag.rotation.x) * ease;
    tag.rotation.y += (goal.y - tag.rotation.y) * ease;
    tag.position.y += (goal.lift - tag.position.y) * ease;
    const settling = Math.abs(goal.x - tag.rotation.x) + Math.abs(goal.y - tag.rotation.y) + Math.abs(goal.lift - tag.position.y) > 1e-4;
    if (settling) invalidate();
  });

  return (
    <group ref={group} rotation={[-0.18, 0.4, -0.18]}>
      <mesh position={[0, 0, -depth / 2]}>
        <extrudeGeometry args={[shapes.tag, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 16 }]} />
        <meshStandardMaterial color="#d9d9d9" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.02, depth / 2 + bevel - 0.005]}>
        <extrudeGeometry args={[shapes.star, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 4 }]} />
        <meshStandardMaterial color="#f2f2f2" metalness={0.95} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.56, depth / 2 + bevel + 0.008]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.025, 40]} />
        <meshStandardMaterial color="#F26A1F" metalness={0.1} roughness={0.35} />
      </mesh>
      <mesh rotation={[1.25, 0.15, 0]}>
        <torusGeometry args={[1.25, 0.012, 12, 96]} />
        <meshStandardMaterial color="#d9d9d9" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  );
}

export default function PopTagScene({ anchor, onReady, onFailed }: { anchor: RefObject<HTMLElement | null>; onReady: () => void; onFailed: () => void }) {
  return (
    <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ fov: 40, position: [0, 0, 5.5] }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }} style={{ pointerEvents: "none" }} aria-hidden="true"
      onCreated={({ gl, scene }) => {
        // A small built-in studio room for chrome reflections; no remote HDRI.
        const pmrem = new THREE.PMREMGenerator(gl);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        pmrem.dispose();
        gl.domElement.addEventListener("webglcontextlost", (event) => { event.preventDefault(); onFailed(); }, { once: true });
      }}>
      <hemisphereLight args={["#ffffff", "#393939", 0.6]} />
      <directionalLight position={[3, 4, 5]} intensity={1.4} />
      <directionalLight position={[-4, -1, 2]} intensity={0.4} />
      <Tag anchor={anchor} onFirstFrame={onReady} />
    </Canvas>
  );
}
