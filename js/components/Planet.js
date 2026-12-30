import { html, useEffect, useRef } from "../lib/react.js";
import { reducedMotion } from "../effects.js";

// A planet and a small satellite, both made of dots in real 3D, drawn with WebGL behind the hero.
// The dots near the mouse are pushed away and light up, and the whole scene leans toward the pointer.
// There is no 3D library: the dots are placed in 3D here and turned and projected in the vertex shader.

const ORBIT = 1.9; // radius of the satellite's path, in planet radii
const SAT_R = 0.12; // radius of the satellite, in planet radii

const VERT = `
precision highp float;
attribute vec3 aPos;
attribute vec4 aMeta; // x kind (0 planet, 1 satellite, 2 orbit path, 3 dust), y random, z angle on the path
uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uR;
uniform float uDpr;
uniform float uSat;
uniform vec3 uSatC;
uniform mat3 uSpin;
uniform mat3 uPlanet;
uniform mat3 uOrb;
uniform mat3 uDust;
uniform mat3 uTilt;
uniform vec2 uMouse;
uniform float uMouseOn;
varying vec4 vCol;

const vec3 CREAM = vec3(0.85, 0.78, 0.66);
const vec3 WARM = vec3(1.0, 0.93, 0.8);
const vec3 RED = vec3(1.0, 0.3, 0.27);

void main() {
  float kind = aMeta.x;
  float seed = aMeta.y;
  vec3 world;
  vec3 n = vec3(0.0, 0.0, 1.0);
  if (kind < 0.5) {
    world = uPlanet * aPos;
    n = uPlanet * normalize(aPos);
  } else if (kind < 1.5) {
    world = uSatC + uSpin * aPos * ${SAT_R.toFixed(3)};
    n = uSpin * normalize(aPos);
  } else if (kind < 2.5) {
    world = uOrb * aPos;
  } else {
    world = uDust * aPos;
  }
  world = uTilt * world;
  n = uTilt * n;

  float persp = 7.0 / (7.0 - world.z);
  vec2 screen = uCenter + vec2(world.x, -world.y) * uR * persp;

  // The pointer pushes nearby dots away and lights them up.
  vec2 dm = screen - uMouse;
  float dist = length(dm);
  float near = uMouseOn * (1.0 - smoothstep(0.0, 150.0, dist));
  screen += (dist > 0.001 ? dm / dist : vec2(0.0)) * near * 34.0 * (0.5 + seed);

  vec3 L = normalize(vec3(-0.55, 0.5, 0.67));
  float lit = max(dot(n, L), 0.0);
  float front = smoothstep(-0.15, 0.35, n.z);
  float depth = clamp(0.5 + world.z * 0.22, 0.25, 1.0);

  float a;
  float size;
  vec3 col = CREAM;
  if (kind < 0.5) {
    a = mix(0.08, 0.3 + 0.62 * lit, front);
    size = 1.5 + seed * 1.5;
    col = mix(CREAM, WARM, lit * 0.8);
  } else if (kind < 1.5) {
    a = mix(0.3, 1.0, front);
    size = 1.8 + seed * 1.2;
    col = mix(RED, WARM, lit * 0.35);
  } else if (kind < 2.5) {
    float diff = mod(uSat - aMeta.z, 6.2831853);
    float trail = exp(-diff * 1.5);
    a = (0.14 + 0.5 * trail) * depth;
    size = 1.3 + seed * 0.8 + trail * 0.6;
    col = mix(CREAM, RED, trail * 0.55);
  } else {
    a = 0.28 * depth * (0.4 + seed);
    size = 1.1 + seed * 0.9;
  }
  a += near * 0.55;
  size *= 1.0 + near * 0.7;

  vCol = vec4(col, a);
  gl_PointSize = min(size * persp * uDpr * clamp(uR / 280.0, 0.8, 1.25), 7.0 * uDpr);
  gl_Position = vec4(screen / uRes * 2.0 - 1.0, 0.0, 1.0) * vec4(1.0, -1.0, 1.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
varying vec4 vCol;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float soft = 1.0 - smoothstep(0.12, 0.5, d);
  gl_FragColor = vec4(vCol.rgb, vCol.a * soft);
}
`;

// Small seeded random numbers, so the dots land in the same place on every visit.
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Dots spread evenly over a sphere of radius 1.
function sphere(count, rnd, jitter, kind, out) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    const phi = i * golden;
    const r = 1 + (rnd() - 0.5) * jitter;
    out.push(Math.cos(phi) * ring * r, y * r, Math.sin(phi) * ring * r, kind, rnd(), 0, 0);
  }
}

function buildDots(small) {
  const rnd = random(7);
  const data = [];
  sphere(small ? 2400 : 4600, rnd, 0.014, 0, data);
  sphere(small ? 90 : 160, rnd, 0, 1, data);
  for (let i = 0, n = small ? 380 : 760; i < n; i++) {
    const angle = rnd() * Math.PI * 2;
    const r = ORBIT * (1 + (rnd() - 0.5) * 0.03);
    data.push(Math.cos(angle) * r, (rnd() - 0.5) * 0.03, Math.sin(angle) * r, 2, rnd(), angle, 0);
  }
  for (let i = 0, n = small ? 70 : 170; i < n; i++) {
    const z = rnd() * 2 - 1;
    const ring = Math.sqrt(1 - z * z);
    const phi = rnd() * Math.PI * 2;
    const r = 2.5 + rnd() * 2.8;
    data.push(Math.cos(phi) * ring * r, z * r, Math.sin(phi) * ring * r, 3, rnd(), 0, 0);
  }
  return new Float32Array(data);
}

// 3x3 turns, stored column by column as WebGL expects.
const turnX = (t) => [1, 0, 0, 0, Math.cos(t), Math.sin(t), 0, -Math.sin(t), Math.cos(t)];
const turnY = (t) => [Math.cos(t), 0, -Math.sin(t), 0, 1, 0, Math.sin(t), 0, Math.cos(t)];
const turnZ = (t) => [Math.cos(t), Math.sin(t), 0, -Math.sin(t), Math.cos(t), 0, 0, 0, 1];
function times(a, b) {
  const out = new Array(9).fill(0);
  for (let c = 0; c < 3; c++)
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) out[c * 3 + r] += a[k * 3 + r] * b[c * 3 + k];
  return out;
}
const apply = (m, [x, y, z]) => [
  m[0] * x + m[3] * y + m[6] * z,
  m[1] * x + m[4] * y + m[7] * z,
  m[2] * x + m[5] * y + m[8] * z,
];

export function Planet() {
  const canvas = useRef(null);

  useEffect(() => {
    const el = canvas.current;
    const gl = el.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const small = window.innerWidth < 760 || navigator.hardwareConcurrency <= 4;
    const dots = buildDots(small);
    const count = dots.length / 7;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, dots, gl.STATIC_DRAW);
    const bind = (name, size, offset) => {
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 28, offset * 4);
    };
    bind("aPos", 3, 0);
    bind("aMeta", 4, 3);

    const u = (name) => gl.getUniformLocation(program, name);
    const loc = Object.fromEntries(
      ["uRes", "uCenter", "uR", "uDpr", "uSat", "uSatC", "uSpin", "uPlanet", "uOrb", "uDust", "uTilt", "uMouse", "uMouseOn"].map(
        (name) => [name, u(name)],
      ),
    );
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    const still = reducedMotion();
    const hero = el.parentElement;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let radius = 200;
    let frame = 0;
    let running = false;
    let visible = true;
    let last = 0;
    let time = still ? 3 : 0;
    // Pointer position in the hero, and how strongly it counts right now.
    const mouse = { x: 0, y: 0, on: 0, goal: 0, lean: [0, 0], leanGoal: [0, 0] };

    const resize = () => {
      const box = hero.getBoundingClientRect();
      width = box.width;
      height = box.height;
      dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      gl.viewport(0, 0, el.width, el.height);
      radius = Math.min(width * 0.4, height * 0.3);
      draw();
    };

    const orbit = times(turnZ(0.28), turnX(1.0));
    const draw = () => {
      const spinAngle = time * 0.07;
      const planet = times(turnX(0.38), turnY(spinAngle));
      const lean = times(turnX(-0.32 + mouse.lean[1] * 0.3), turnY(mouse.lean[0] * 0.4));
      const sat = time * 0.34;
      const satPos = apply(orbit, [Math.cos(sat) * ORBIT, 0, Math.sin(sat) * ORBIT]);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(loc.uRes, width, height);
      gl.uniform2f(loc.uCenter, width * 0.5, height * 0.42);
      gl.uniform1f(loc.uR, radius);
      gl.uniform1f(loc.uDpr, dpr);
      gl.uniform1f(loc.uSat, sat % (Math.PI * 2));
      gl.uniform3fv(loc.uSatC, satPos);
      gl.uniformMatrix3fv(loc.uSpin, false, times(turnX(0.5), turnY(time * 0.9)));
      gl.uniformMatrix3fv(loc.uPlanet, false, planet);
      gl.uniformMatrix3fv(loc.uOrb, false, orbit);
      gl.uniformMatrix3fv(loc.uDust, false, turnY(time * 0.012));
      gl.uniformMatrix3fv(loc.uTilt, false, lean);
      gl.uniform2f(loc.uMouse, mouse.x, mouse.y);
      gl.uniform1f(loc.uMouseOn, mouse.on);
      gl.drawArrays(gl.POINTS, 0, count);
    };

    const tick = (now) => {
      frame = 0;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      time += dt;
      const ease = 1 - Math.exp(-dt * 4);
      mouse.on += (mouse.goal - mouse.on) * ease;
      mouse.lean[0] += (mouse.leanGoal[0] - mouse.lean[0]) * ease * 0.6;
      mouse.lean[1] += (mouse.leanGoal[1] - mouse.lean[1]) * ease * 0.6;
      draw();
      if (running && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (still || frame || !visible || document.hidden) return;
      last = 0;
      running = true;
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      const box = el.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      const inside = y >= 0 && y <= box.height && x >= 0 && x <= box.width;
      mouse.goal = inside ? 1 : 0;
      if (!inside) return void (mouse.leanGoal = [0, 0]);
      mouse.x = x;
      mouse.y = y;
      mouse.leanGoal = [(x / box.width - 0.5) * 2, (y / box.height - 0.5) * 2];
    };
    const onLeave = () => {
      mouse.goal = 0;
      mouse.leanGoal = [0, 0];
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    observer.observe(el);
    const resizer = new ResizeObserver(resize);
    resizer.observe(hero);
    document.addEventListener("visibilitychange", start);
    if (!still) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    resize();
    start();

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizer.disconnect();
      document.removeEventListener("visibilitychange", start);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return html`<canvas ref=${canvas} className="planet" aria-hidden="true" />`;
}
