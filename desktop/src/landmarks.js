// One silhouette per project, so the map can be read without labels.
import * as THREE from "three";
import { C, box, cyl, ball, dome, torus, gable, windows } from "./kit.js";

function house(g, p, { x, z, w = 1.5, d = 1.6, h = 1.25, roof }) {
  const wall = p.mat(C.wall);
  const top = p.mat(roof);
  const lit = p.mat(C.sun, { glow: true, clay: "#c9c8c2" });
  box(g, wall, w, h, d, x, 0, z);
  gable(g, top, w * 1.2, h * 0.72, d * 1.08, x, h, z);
  windows(g, lit, { w, d, x, z, y: h * 0.38, cols: 2, size: 0.22 });
}

// Toolbox: one house per command, and a clock tower for the program that joins them.
export function toolbox(paints) {
  const g = new THREE.Group();
  const roofs = [C.coral, C.sun, C.cobalt, C.leaf, C.grape, C.rose, C.teal, C.coral];
  const spots = [[-3.6, 3.4], [-1.1, 3.7], [1.6, 3.5], [-4.2, 0.9], [3.9, 1.6], [-3.6, -1.8], [4.0, -1.0], [-1.2, -3.6]];
  spots.forEach(([x, z], i) => {
    const p = paints[i];
    const part = new THREE.Group();
    house(part, p, { x: 0, z: 0, roof: roofs[i] });
    part.position.set(x, 0, z);
    g.add(part);
  });
  const p = paints[8];
  const wall = p.mat(C.wall);
  const roof = p.mat(C.coral);
  const face = p.mat(C.cream, { glow: true, clay: "#f4f2ec" });
  const hand = p.mat(C.ink, { clay: "#b9b8b2" });
  box(g, wall, 2.1, 4.6, 2.1, 0.4, 0, -0.4);
  box(g, roof, 2.4, 0.3, 2.4, 0.4, 4.6, -0.4);
  cyl(g, roof, 0, 1.6, 2.1, 0.4, 4.9, -0.4, 4).rotation.y = Math.PI / 4;
  const dial = cyl(g, face, 0.66, 0.66, 0.1, 0.4, 3.35, 0.68);
  dial.rotation.x = Math.PI / 2;
  box(g, hand, 0.08, 0.46, 0.06, 0.4, 3.39, 0.76);
  box(g, hand, 0.34, 0.08, 0.06, 0.53, 3.39, 0.76);
  return g;
}

// Byte buffers and parsing: a windmill that grinds text into tokens.
export function mill([p]) {
  const g = new THREE.Group();
  const body = p.mat(C.wall);
  const cap = p.mat(C.cobalt);
  const sail = p.mat(C.sun);
  cyl(g, body, 1.05, 1.6, 4, 0, 0, 0, 32);
  cyl(g, cap, 0, 1.45, 1.5, 0, 4, 0, 32);
  const rotor = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    box(arm, cap, 0.14, 2.7, 0.14, 0, 0, 0);
    box(arm, sail, 0.72, 1.85, 0.1, 0.36, 0.75, 0);
    arm.rotation.z = (i * Math.PI) / 2 + 0.4;
    rotor.add(arm);
  }
  rotor.position.set(0, 3.5, 1.55);
  g.add(rotor);
  house(g, p, { x: 2.5, z: 0.6, w: 1.4, d: 1.4, h: 1, roof: C.coral });
  g.userData.spin = rotor;
  return g;
}

// LRU cache: a round vault with a ring of recently used drawers.
export function vault([p]) {
  const g = new THREE.Group();
  const stone = p.mat(C.cream);
  const gold = p.mat(C.sun);
  const roof = p.mat(C.grape);
  cyl(g, stone, 2.3, 2.45, 0.5, 0, 0, 0);
  cyl(g, stone, 1.85, 1.85, 2.1, 0, 0.5, 0);
  torus(g, gold, 1.92, 0.14, 0, 2.6, 0);
  dome(g, roof, 1.8, 0, 2.65, 0);
  ball(g, gold, 0.34, 0, 4.62, 0);
  const door = cyl(g, gold, 0.7, 0.7, 0.2, 0, 0.65, 1.82);
  door.rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) {
    const hue = p.mat([C.coral, C.sun, C.leaf, C.cobalt, C.grape][i]);
    box(g, hue, 0.66, 0.66, 0.66, -3 + i * 0.86, 0, 3.1);
  }
  return g;
}

// Shell and pipelines: a station where pipes carry one program's output to the next.
export function station([p]) {
  const g = new THREE.Group();
  const wall = p.mat(C.wall);
  const roof = p.mat(C.teal);
  const pipe = p.mat(C.coral);
  const lit = p.mat(C.sun, { glow: true, clay: "#c9c8c2" });
  box(g, wall, 6, 1.9, 2.4, 0, 0, -0.8);
  const vaultRoof = cyl(g, roof, 1.35, 1.35, 6.25, 0, 0, 0, 40);
  vaultRoof.rotation.z = Math.PI / 2;
  vaultRoof.position.set(0, 1.9, -0.8);
  vaultRoof.scale.set(0.52, 1, 0.98);
  windows(g, lit, { w: 6, d: 2.4, z: -0.8, y: 0.55, cols: 5, size: 0.42 });
  for (const [i, x] of [-2.2, 0, 2.2].entries()) {
    cyl(g, pipe, 0.5, 0.5, 1.5 + i * 0.35, x, 0, 2);
    torus(g, pipe, 0.5, 0.12, x, 1.5 + i * 0.35, 2);
  }
  for (const x of [-1.1, 1.1]) {
    const link = cyl(g, pipe, 0.22, 0.22, 2.2, 0, 0, 0, 16);
    link.rotation.z = Math.PI / 2;
    link.position.set(x, 0.85, 2);
  }
  return g;
}

// Allocator: a yard of blocks, handed out and returned.
export function yard([p]) {
  const g = new THREE.Group();
  const cols = [C.coral, C.cobalt, C.sun, C.leaf, C.grape];
  const mats = cols.map((c) => p.mat(c));
  const stacks = [[-2.6, 1.6, 2], [-0.9, 1.9, 1], [0.8, 1.4, 3], [-2.3, -0.3, 1], [-0.6, -0.2, 2], [1.4, -0.5, 1]];
  stacks.forEach(([x, z, n], i) => {
    for (let k = 0; k < n; k++) box(g, mats[(i + k) % 5], 1.45, 0.85, 1.1, x, k * 0.87, z);
  });
  const steel = p.mat(C.sun);
  const cable = p.mat(C.ink, { clay: "#c9c8c2" });
  box(g, steel, 0.34, 5.2, 0.34, 2.9, 0, -1.8);
  box(g, steel, 4.6, 0.3, 0.3, 1.2, 5, -1.8);
  box(g, cable, 0.05, 2.1, 0.05, -0.6, 2.9, -1.8, 0.01);
  box(g, mats[0], 1.2, 0.7, 0.9, -0.6, 2.2, -1.8);
  return g;
}

// Virtual memory: a grid of pages, some resident (raised) and some swapped out.
export function pages([p]) {
  const g = new THREE.Group();
  const frame = p.mat(C.cream);
  const hot = [p.mat(C.cobalt), p.mat(C.grape), p.mat(C.rose)];
  const cold = p.mat("#b7c3dd");
  box(g, frame, 7, 0.3, 5.6, 0, 0, 0);
  const heights = [2.2, 0.3, 1.2, 3.1, 0.3, 0.3, 1.7, 0.3, 0.9, 2.5, 1.4, 0.3];
  heights.forEach((h, i) => {
    const x = -2.4 + (i % 4) * 1.6;
    const z = -1.7 + Math.floor(i / 4) * 1.7;
    box(g, h > 0.5 ? hot[i % 3] : cold, 1.3, h, 1.35, x, 0.3, z, 0.18);
  });
  return g;
}

// Message broker: a post office that fans one message out to many listeners.
export function post([p]) {
  const g = new THREE.Group();
  house(g, p, { x: -0.6, z: 0, w: 2.8, d: 2.2, h: 1.7, roof: C.rose });
  const mast = p.mat(C.wall);
  const dish = p.mat(C.cobalt);
  cyl(g, mast, 0.14, 0.18, 4, 2, 0, -0.6, 12);
  for (const [y, a] of [[2.3, 0.5], [3.3, -0.6], [4.1, 0.1]]) {
    const d = dome(g, dish, 0.66, 2, y, -0.6);
    d.scale.y = 0.45;
    d.rotation.set(-1.1, 0, a);
  }
  box(g, p.mat(C.sun), 0.9, 0.6, 0.7, 1.8, 0, 1.6);
  box(g, p.mat(C.leaf), 0.8, 0.5, 0.6, 2.7, 0, 0.8);
  return g;
}

// Binary records: a columned archive.
export function archive([p]) {
  const g = new THREE.Group();
  const stone = p.mat(C.cream);
  const roof = p.mat(C.leaf);
  box(g, stone, 4.8, 0.4, 3.4);
  box(g, stone, 3.8, 2.2, 2.2, 0, 0.4, -0.4);
  for (let i = 0; i < 5; i++) cyl(g, stone, 0.2, 0.24, 2.2, -1.9 + i * 0.95, 0.4, 1.2, 16);
  box(g, stone, 4.7, 0.34, 3.3, 0, 2.6, 0);
  const r = gable(g, roof, 4.9, 1.25, 3.4, 0, 2.94, 0);
  r.scale.x = 1;
  return g;
}

// Parallel search: a lighthouse sweeping many files at once.
export function lighthouse([p]) {
  const g = new THREE.Group();
  const white = p.mat("#ffffff");
  const red = p.mat(C.coral);
  const lamp = p.mat(C.sun, { glow: true, clay: "#f4f2ec" });
  const rock = p.mat("#8f9bb3");
  cyl(g, rock, 1.9, 2.2, 0.6, 0, 0, 0, 9);
  for (let i = 0; i < 5; i++) {
    const r = 1.15 - i * 0.11;
    cyl(g, i % 2 ? white : red, r - 0.11, r, 0.95, 0, 0.6 + i * 0.95, 0, 32);
  }
  torus(g, red, 0.85, 0.1, 0, 5.4, 0);
  cyl(g, lamp, 0.5, 0.5, 0.75, 0, 5.4, 0);
  cyl(g, red, 0, 0.8, 0.8, 0, 6.15, 0);
  return g;
}

// TCP server: a signal tower with a ring for each open connection.
export function tower([p]) {
  const g = new THREE.Group();
  const steel = p.mat("#ffffff");
  const red = p.mat(C.coral);
  const wave = p.mat(C.cobalt, { glow: true });
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const leg = cyl(g, steel, 0.09, 0.14, 5.4, 0, 0, 0, 8);
    leg.position.set(dx * 0.62, 2.65, dz * 0.62);
    leg.rotation.set(-dz * 0.105, 0, dx * 0.105);
  }
  for (const y of [1.3, 2.8, 4.2]) {
    const s = 1.5 - y * 0.2;
    box(g, red, s, 0.14, s, 0, y, 0, 0.04);
  }
  cyl(g, red, 0.07, 0.07, 1.6, 0, 5.3, 0, 8);
  ball(g, red, 0.24, 0, 7, 0);
  for (const r of [0.8, 1.35, 1.9]) torus(g, wave, r, 0.055, 0, 6.3, 0);
  house(g, p, { x: 2.3, z: 1, w: 1.5, d: 1.5, h: 1, roof: C.cobalt });
  return g;
}
