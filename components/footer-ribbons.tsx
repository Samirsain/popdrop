"use client";

import { useEffect, useRef } from "react";

/*
 * Glowing dotted ribbons behind the footer, recoloured to the POPDROPS oranges.
 * Adapted from "Ribbon Field" in ThreeUI Community by Meng To (MIT License, https://github.com/MengTo/threeui).
 * Raw WebGL, no library. Runs only on wide screens with motion allowed, and only while on screen.
 */
const vertex = "attribute vec2 position; void main() { gl_Position = vec4(position, 0.0, 1.0); }";
const fragment = `
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform vec2 pointer;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

float ribbon(vec2 uv, float offset, float width, float phase) {
  float y = 0.55 + 0.20 * sin(uv.x * 2.15 + phase) + 0.045 * sin(uv.x * 7.0 - phase * 0.7);
  float d = abs(uv.y - y - offset);
  return exp(-(d * d) / width);
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  float t = time * 0.22;
  float drift = (pointer.x - 0.5) * 0.06;
  float rightFade = smoothstep(0.28, 0.72, uv.x);
  float r1 = ribbon(vec2(uv.x + drift, uv.y), 0.03, 0.0065, t + 0.9);
  float r2 = ribbon(vec2(uv.x - drift * 0.7, uv.y), -0.23, 0.0085, t + 3.25);
  float r3 = ribbon(vec2(uv.x + drift * 0.4, uv.y), 0.25, 0.014, t + 1.85);
  vec3 col = vec3(0.949, 0.416, 0.122) * r1 + vec3(0.702, 0.235, 0.047) * r2 + vec3(1.0, 0.604, 0.361) * r3 * 0.6;
  vec2 grid = fract(gl_FragCoord.xy / 7.0) - 0.5;
  float dots = smoothstep(0.29, 0.11, length(grid)) * (0.48 + 0.52 * hash(floor(gl_FragCoord.xy / 7.0)))
    * (0.72 + 0.28 * sin((uv.x + uv.y) * 38.0 + time * 1.3));
  // Capped so the footer's small grey text keeps 4.5:1 over the brightest dots.
  float alpha = clamp((r1 * 1.14 + r2 * 1.05 + r3 * 0.48) * 1.55 * dots * rightFade, 0.0, 1.0) * 0.28;
  gl_FragColor = vec4(col / max(max(col.r, col.g), 0.001), alpha);
}`;

export function FooterRibbons() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host || !matchMedia("(min-width: 48rem) and (prefers-reduced-motion: no-preference)").matches) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const [resolution, time, pointer] = ["resolution", "time", "pointer"].map((name) => gl.getUniformLocation(program, name));

    let target = 0.72, current = 0.72, frame = 0;
    const started = performance.now();
    const render = (now: number) => {
      current += (target - current) * 0.035;
      gl.uniform1f(time, (now - started) / 1000);
      gl.uniform2f(pointer, current, 0.42);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frame = requestAnimationFrame(render);
    };
    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(host.clientWidth * ratio));
      canvas.height = Math.max(1, Math.floor(host.clientHeight * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
    };
    const move = (event: PointerEvent) => { target = 0.72 + ((event.clientX - host.getBoundingClientRect().left) / host.clientWidth - 0.72); };
    const sizes = new ResizeObserver(resize);
    const onScreen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !frame) frame = requestAnimationFrame(render);
      if (!entry.isIntersecting && frame) { cancelAnimationFrame(frame); frame = 0; }
    });
    sizes.observe(host);
    onScreen.observe(host);
    host.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      onScreen.disconnect();
      host.removeEventListener("pointermove", move);
      // Not loseContext(): a remount (Strict Mode, fast refresh) gets the same canvas context back.
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={canvasRef} className="footer-ribbons" aria-hidden="true" />;
}
