// Shared 3D building blocks. A "Paint" owns materials that start as white clay
// and take on their real colour as the learner builds that part.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const THEMES = {
  day: {
    water: "#58bcc6", rings: ["#72cbd0", "#97dcda"], sand: "#f2d9a8", grass: "#9fd36b",
    claySand: "#d9d8d2", clayGrass: "#e9e9e2", clay: "#fbf9f4", road: "#fffaf0",
    sun: "#fff1d6", sunPower: 2.5, sky: "#d9efff", ground: "#8fb7a0", hemi: 1.25, glow: 0,
  },
};

export const C = {
  coral: "#ff6b57", sun: "#ffbb33", cobalt: "#3f6fe4", grape: "#8259d9", leaf: "#2fa772",
  rose: "#ee5d92", teal: "#1f9e9a", cream: "#fff1d0", ink: "#26304f", wood: "#c98a55",
  wall: "#fff3df", pine: "#2e8f62", pine2: "#48ad6b",
};

export class Paint {
  constructor(theme) {
    this.theme = theme;
    this.list = [];
  }
  mat(color, opts = {}) {
    const clay = opts.clay ?? this.theme.clay;
    const m = new THREE.MeshStandardMaterial({ color: clay, roughness: 0.82, metalness: 0 });
    this.list.push({ m, clay: new THREE.Color(clay), color: new THREE.Color(color), glow: opts.glow });
    return m;
  }
  set(level) {
    for (const p of this.list) {
      p.m.color.copy(p.clay).lerp(p.color, level);
      if (p.glow) {
        p.m.emissive.set(p.color);
        p.m.emissiveIntensity = level * this.theme.glow * 1.6;
      }
    }
  }
}

const shadow = (mesh) => {
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
};

export function box(g, m, w, h, d, x = 0, y = 0, z = 0, r = 0.12) {
  const mesh = shadow(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m));
  mesh.position.set(x, y + h / 2, z);
  g.add(mesh);
  return mesh;
}

export function cyl(g, m, rt, rb, h, x = 0, y = 0, z = 0, seg = 40) {
  const mesh = shadow(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m));
  mesh.position.set(x, y + h / 2, z);
  g.add(mesh);
  return mesh;
}

export function ball(g, m, r, x, y, z) {
  const mesh = shadow(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), m));
  mesh.position.set(x, y, z);
  g.add(mesh);
  return mesh;
}

export function dome(g, m, r, x, y, z) {
  const mesh = shadow(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), m));
  mesh.position.set(x, y, z);
  g.add(mesh);
  return mesh;
}

export function torus(g, m, r, tube, x, y, z, flat = true) {
  const mesh = shadow(new THREE.Mesh(new THREE.TorusGeometry(r, tube, 12, 48), m));
  mesh.position.set(x, y, z);
  if (flat) mesh.rotation.x = Math.PI / 2;
  g.add(mesh);
  return mesh;
}

// Pitched roof: a triangular prism running along z.
export function gable(g, m, w, h, d, x, y, z) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 });
  geo.translate(0, 0, -d / 2);
  const mesh = shadow(new THREE.Mesh(geo, m));
  mesh.position.set(x, y, z);
  g.add(mesh);
  return mesh;
}

// Small windows on the two faces the camera can see.
export function windows(g, m, { w, d, y, cols = 2, size = 0.24, x = 0, z = 0 }) {
  for (let i = 0; i < cols; i++) {
    const t = (i + 0.5) / cols - 0.5;
    box(g, m, size, size * 1.3, 0.05, x + t * w * 0.85, y, z + d / 2 + 0.01, 0.02);
    box(g, m, 0.05, size * 1.3, size, x + w / 2 + 0.01, y, z + t * d * 0.85, 0.02);
  }
}

export function lights(scene, theme, extent = 55, soft = 5) {
  scene.add(new THREE.HemisphereLight(theme.sky, theme.ground, theme.hemi));
  const sun = new THREE.DirectionalLight(theme.sun, theme.sunPower);
  sun.position.set(-34, 46, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, far: 160 });
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = soft;
  scene.add(sun);
}

export function isoCamera(height, aspect, target) {
  const cam = new THREE.OrthographicCamera((-height * aspect) / 2, (height * aspect) / 2, height / 2, -height / 2, 1, 400);
  cam.position.copy(target).add(new THREE.Vector3(1, 1.06, 1).normalize().multiplyScalar(150));
  cam.lookAt(target);
  cam.updateMatrixWorld();
  return cam;
}

export function renderer(canvas, w, h) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.max(window.devicePixelRatio, 1.5));
  r.setSize(w, h, false);
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  return r;
}

// Screen-aligned ground coordinates: u goes right, v comes toward the viewer.
export const at = (u, v, y = 0) => new THREE.Vector3((u + v) / Math.SQRT2, y, (v - u) / Math.SQRT2);
