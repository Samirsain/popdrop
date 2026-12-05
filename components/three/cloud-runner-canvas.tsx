"use client";

import { useEffect, useRef } from "react";
import {
  AmbientLight, CylinderGeometry, DirectionalLight, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  OrthographicCamera, PlaneGeometry, RingGeometry, Scene, SRGBColorSpace, TextureLoader, WebGLRenderer,
} from "three";

export function CloudRunnerCanvas({ tilt, onReady, onUnavailable }: {
  tilt: number; onReady: () => void; onUnavailable: () => void;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const target = useRef({ pointer: 0, tilt: 0, elevation: 0 });
  const render = useRef<(() => void) | null>(null);
  const callbacks = useRef({ onReady, onUnavailable });

  useEffect(() => { callbacks.current = { onReady, onUnavailable }; }, [onReady, onUnavailable]);
  useEffect(() => { target.current.tilt = tilt; render.current?.(); }, [tilt]);

  useEffect(() => {
    const container = holder.current;
    if (!container) return;
    const canvas = document.createElement("canvas");
    let renderer: WebGLRenderer;
    try {
      const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
      if (!context) {
        callbacks.current.onUnavailable();
        return;
      }
      renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    } catch {
      callbacks.current.onUnavailable();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x161816, 0);
    container.append(canvas);

    const scene = new Scene();
    const camera = new OrthographicCamera();
    camera.position.set(0, 2.1, 6);
    camera.lookAt(0, .68, 0);
    scene.add(new AmbientLight(0xebf2eb, 1.4));
    const key = new DirectionalLight(0xffffff, 2.5);
    key.position.set(-3, 4, 2);
    scene.add(key);

    const podium = new Mesh(new CylinderGeometry(1.45, 1.59, .23, 48), new MeshStandardMaterial({ color: 0x383d38, roughness: .72, metalness: .22 }));
    podium.position.y = -.21;
    const trim = new Mesh(new RingGeometry(1.36, 1.39, 48), new MeshBasicMaterial({ color: 0xb9ec63 }));
    trim.rotation.x = -Math.PI / 2;
    trim.position.y = -.092;
    scene.add(podium, trim);

    const shoe = new Group();
    const panel = new Mesh(new PlaneGeometry(3.45, 2.3), new MeshBasicMaterial({ transparent: true, depthWrite: false }));
    panel.visible = false;
    shoe.add(panel);
    shoe.position.set(0, .89, 0);
    scene.add(shoe);

    let frame: number | null = null;
    let disposed = false;
    const texture = new TextureLoader().load("/home/drop-studio-runner.webp", (image) => {
      if (disposed) return;
      image.colorSpace = SRGBColorSpace;
      panel.material.map = image;
      panel.material.needsUpdate = true;
      panel.visible = true;
      renderer.render(scene, camera);
      callbacks.current.onReady();
    }, undefined, () => {
      if (!disposed) callbacks.current.onUnavailable();
    });

    function renderFrame() {
      frame = null;
      const heading = target.current.tilt + target.current.pointer;
      const elevation = target.current.elevation;
      shoe.rotation.y += (heading - shoe.rotation.y) * .19;
      shoe.rotation.x += (elevation - shoe.rotation.x) * .19;
      shoe.position.y = .89 + shoe.rotation.x * .26;
      renderer.render(scene, camera);
      if (Math.abs(heading - shoe.rotation.y) + Math.abs(elevation - shoe.rotation.x) > .002) schedule();
    }

    function schedule() {
      if (frame === null) frame = window.requestAnimationFrame(renderFrame);
    }
    render.current = schedule;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      const aspect = width / height;
      const heightUnits = Math.max(3, 4.25 / aspect);
      camera.left = -heightUnits * aspect / 2;
      camera.right = -camera.left;
      camera.top = heightUnits / 2;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      schedule();
    });
    observer.observe(container);

    function unavailable(event: Event) {
      event.preventDefault();
      callbacks.current.onUnavailable();
    }
    canvas.addEventListener("webglcontextlost", unavailable);
    return () => {
      disposed = true;
      render.current = null;
      if (frame !== null) window.cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", unavailable);
      texture.dispose();
      for (const mesh of [podium, trim, panel]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, []);

  return <div className="studio-renderer" ref={holder}
    onPointerMove={(event) => {
      if (event.pointerType === "touch") return;
      const bounds = event.currentTarget.getBoundingClientRect();
      target.current.pointer = ((event.clientX - bounds.left) / bounds.width - .5) * .36;
      target.current.elevation = ((event.clientY - bounds.top) / bounds.height - .5) * .16;
      render.current?.();
    }}
    onPointerLeave={() => {
      target.current.pointer = 0;
      target.current.elevation = 0;
      render.current?.();
    }} />;
}
