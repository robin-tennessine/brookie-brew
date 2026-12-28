'use client';
import { useEffect, useRef } from 'react';

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Organic metaball blobs using SDF + smooth-minimum.
// 5 large circles drift in Lissajous paths and merge/split fluidly —
// matching the Karo-style flowing orange liquid effect.
const FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_res;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float ar = u_res.x / u_res.y;
  vec2 p = vec2(uv.x * ar, uv.y);

  float t = u_time * 0.18;

  vec2 b0 = vec2(ar*(0.28 + 0.26*sin(t*0.50)),       0.42 + 0.26*cos(t*0.41));
  vec2 b1 = vec2(ar*(0.66 + 0.22*cos(t*0.37)),       0.60 + 0.22*sin(t*0.52));
  vec2 b2 = vec2(ar*(0.50 + 0.24*sin(t*0.61 + 1.0)), 0.28 + 0.26*cos(t*0.34));
  vec2 b3 = vec2(ar*(0.36 + 0.20*cos(t*0.46 + 2.0)), 0.70 + 0.20*sin(t*0.63));
  vec2 b4 = vec2(ar*(0.74 + 0.16*sin(t*0.57 + 1.5)), 0.52 + 0.16*cos(t*0.43));

  float d0 = length(p - b0) - 0.34;
  float d1 = length(p - b1) - 0.28;
  float d2 = length(p - b2) - 0.26;
  float d3 = length(p - b3) - 0.24;
  float d4 = length(p - b4) - 0.20;

  float d = smin(d0, d1, 0.24);
  d = smin(d,  d2,  0.20);
  d = smin(d,  d3,  0.17);
  d = smin(d,  d4,  0.15);

  // Orange #ff4814 core fading to deeper amber at edges
  vec3 inner = vec3(1.00, 0.28, 0.08);
  vec3 outer = vec3(0.70, 0.14, 0.02);

  float core = smoothstep(0.06, -0.20, d);
  float glow = smoothstep(0.42, -0.08, d);
  float t2   = clamp(core / max(glow, 0.001), 0.0, 1.0);

  vec3 col   = mix(outer, inner, t2) * glow;
  float alpha = glow * 0.70;

  gl_FragColor = vec4(col, alpha);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('[blob]', gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export default function CausticsBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
    if (!gl) return;

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERT);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vert || !frag) return;

    const prog = gl.createProgram()!;
    gl.attachShader(prog, vert);
    gl.attachShader(prog, frag);
    gl.linkProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,  1, -1, -1,  1,
      -1,  1,  1, -1,  1,  1,
    ]), gl.STATIC_DRAW);

    const posLoc  = gl.getAttribLocation(prog, 'a_pos');
    const timeLoc = gl.getUniformLocation(prog, 'u_time');
    const resLoc  = gl.getUniformLocation(prog, 'u_res');

    gl.useProgram(prog);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let raf = 0;
    const start = performance.now();

    function resize() {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas!.width  = window.innerWidth  * dpr;
      canvas!.height = window.innerHeight * dpr;
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
    }

    function draw() {
      const t = (performance.now() - start) / 1000;
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.uniform1f(timeLoc, t);
      gl!.uniform2f(resLoc, canvas!.width, canvas!.height);
      gl!.drawArrays(gl!.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="bb-caustics"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 9000,
        mixBlendMode: 'screen',
        opacity: 0.55,
      }}
    />
  );
}
