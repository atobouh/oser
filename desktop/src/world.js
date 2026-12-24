// The map: the computer you are building, one island per project.
import * as THREE from "three";
import * as L from "./landmarks.js";
import { THEMES, C, Paint, box, cyl, ball, lights, isoCamera, renderer, at } from "./kit.js";
import { rng } from "./random.js";
import { PROJECTS, levelsFor } from "./projects.js";

// Where each project's island sits and what stands on it.
const LAYOUT = {
  unix: { u: -23, v: 17, r: 7.6, wide: 1.18, make: L.toolbox, top: 7.6, parts: 9 },
  text: { u: -5, v: 24, r: 5, wide: 1.2, make: L.mill, top: 6.4 },
  lru: { u: 11.5, v: 22, r: 5, wide: 1.2, make: L.vault, top: 5.4 },
  shell: { u: 26, v: 9, r: 6, wide: 1.15, make: L.station, top: 4 },
  alloc: { u: 9, v: 3.5, r: 5.4, wide: 1.15, make: L.yard, top: 5.8 },
  vm: { u: -8.5, v: 3, r: 5.6, wide: 1.15, make: L.pages, top: 4 },
  broker: { u: -27, v: -7, r: 5, wide: 1.15, make: L.post, top: 5 },
  records: { u: -12, v: -16, r: 4.8, wide: 1.2, make: L.archive, top: 4.8 },
  search: { u: 6, v: -17.5, r: 4.4, wide: 1.2, make: L.lighthouse, top: 7.4 },
  tcp: { u: 23, v: -14, r: 5, wide: 1.2, make: L.tower, top: 7.8 },
};
export const ISLANDS = PROJECTS.map((p) => ({ ...p, ...LAYOUT[p.id] }));
// Specializations wait on the horizon until Foundation is done.
export const HORIZON = [
  { name: "Networking", u: 15, v: -33 },
  { name: "Kernels", u: 32, v: -30 },
  { name: "Databases", u: -4, v: -33 },
];

function blob(rad, wide, seed, scale = 1) {
  const s = new THREE.Shape();
  const pts = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const k = rad * scale * (1 + 0.085 * Math.sin(3 * a + seed) + 0.05 * Math.sin(5 * a + seed * 2.3));
    const p = at(Math.cos(a) * k * wide, Math.sin(a) * k);
    pts.push(new THREE.Vector2(p.x, -p.z));
  }
  s.setFromPoints(pts);
  return s;
}

function slab(shape, mat, depth, y, bevel = 0.25) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = y;
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

const flat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 1 });

function tree(g, p, x, z, s, kind) {
  const trunk = p.mat(C.wood);
  const leaf = p.mat(kind > 0.5 ? C.pine : C.pine2);
  cyl(g, trunk, 0.1 * s, 0.13 * s, 0.5 * s, x, 0, z, 8);
  if (kind > 0.66) ball(g, leaf, 0.55 * s, x, 0.95 * s, z);
  else {
    cyl(g, leaf, 0, 0.55 * s, 0.85 * s, x, 0.4 * s, z, 14);
    cyl(g, leaf, 0, 0.42 * s, 0.7 * s, x, 0.9 * s, z, 14);
  }
}

const GROUND = 1.85;

export function createWorld(canvas, width, height) {
  const theme = THEMES.day;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(theme.water);
  lights(scene, theme);
  const view = 49;
  const target = at(0, -1.2, 0);
  const camera = isoCamera(view, width / height, target);
  const gl = renderer(canvas, width, height);

  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), flat(theme.water));
  water.rotation.x = -Math.PI / 2;
  water.receiveShadow = true;
  scene.add(water);

  const islands = ISLANDS.map((spec, i) => {
    const group = new THREE.Group();
    group.position.copy(at(spec.u, spec.v));
    scene.add(group);
    const rings = [1.3, 1.14].map((s, k) => {
      const ring = slab(blob(spec.r, spec.wide, i * 1.7, s), flat(theme.rings[k]), 0.04, 0.02 + k * 0.05, 0);
      ring.castShadow = false;
      group.add(ring);
      return ring;
    });
    const land = new Paint(theme);
    group.add(slab(blob(spec.r, spec.wide, i * 1.7), land.mat(theme.sand, { clay: theme.claySand }), 1.1, 0.2, 0.3));
    group.add(slab(blob(spec.r, spec.wide, i * 1.7, 0.92), land.mat(theme.grass, { clay: theme.clayGrass }), 0.25, 1.45, 0.15));

    const paints = Array.from({ length: spec.parts || 1 }, () => new Paint(theme));
    const building = spec.make(paints);
    building.position.y = GROUND;
    group.add(building);

    const flora = new Paint(theme);
    const trees = new THREE.Group();
    trees.position.y = GROUND;
    const random = rng(97 + i * 131);
    for (let k = 0; k < spec.r * 2.6; k++) {
      const a = random() * Math.PI * 2;
      // Keep the camera side clear so trees never hide the building.
      if (Math.sin(a) > 0.55) continue;
      const d = spec.r * (0.68 + random() * 0.16);
      const p = at(Math.cos(a) * d * spec.wide, Math.sin(a) * d);
      tree(trees, flora, p.x, p.z, 0.75 + random() * 0.55, random());
    }
    group.add(trees);
    return { spec, group, rings, land, flora, paints, building };
  });

  // Far shores: flat pale silhouettes that promise more.
  for (const [i, h] of HORIZON.entries()) {
    const g = new THREE.Group();
    g.position.copy(at(h.u, h.v));
    const p = new Paint(theme);
    g.add(slab(blob(4.2, 1.35, i * 3, 1.18), flat(theme.rings[0]), 0.04, 0.03, 0));
    g.add(slab(blob(4.2, 1.35, i * 3), p.mat(theme.clayGrass, { clay: theme.clayGrass }), 0.7, 0.1));
    const random = rng(31 + i);
    for (let k = 0; k < 7; k++) {
      const q = at((random() - 0.5) * 7, (random() - 0.5) * 3.5);
      box(g, p.mat(theme.clay), 0.6 + random(), 0.5 + random() * 2.6, 0.6 + random(), q.x, 0.9, q.z);
    }
    p.set(0);
    scene.add(g);
  }

  const roads = ISLANDS.slice(1).map((to, i) => {
    const from = ISLANDS[i];
    const a = new THREE.Vector2(from.u, from.v);
    const b = new THREE.Vector2(to.u, to.v);
    const dir = b.clone().sub(a).normalize();
    const start = a.clone().addScaledVector(dir, from.r * 0.95);
    const end = b.clone().addScaledVector(dir, -to.r * 0.95);
    const mid = start.clone().add(end).multiplyScalar(0.5).add(new THREE.Vector2(-dir.y, dir.x).multiplyScalar(2));
    const curve = new THREE.CatmullRomCurve3([start, mid, end].map((q) => at(q.x, q.y, GROUND - 0.12)));
    const len = curve.getLength();
    const deck = new THREE.Group();
    const road = flat(theme.road);
    const steps = Math.ceil(len * 3);
    for (let k = 0; k < steps; k++) {
      const p = curve.getPointAt((k + 0.5) / steps);
      const t = curve.getTangentAt((k + 0.5) / steps);
      const tile = box(deck, road, len / steps + 0.08, 0.24, 1.15, 0, 0, 0, 0.03);
      tile.position.copy(p);
      tile.rotation.y = -Math.atan2(t.z, t.x);
      if (k % 7 === 3) cyl(deck, road, 0.18, 0.18, p.y, p.x, 0, p.z, 10);
    }
    const stones = new THREE.Group();
    const stone = flat(theme.clay);
    for (let k = 1; k < len / 1.3; k++) {
      const p = curve.getPointAt(Math.min(1, (k * 1.3) / len));
      cyl(stones, stone, 0.32, 0.36, 0.6, p.x, 0, p.z, 16);
    }
    const hues = [C.coral, C.sun, C.cobalt, C.grape, C.leaf];
    const packets = Array.from({ length: Math.max(3, Math.floor(len / 2.6)) }, (_, k) => {
      const m = new THREE.MeshStandardMaterial({ color: hues[(k + i) % 5], roughness: 0.5 });
      m.emissive.set(hues[(k + i) % 5]);
      m.emissiveIntensity = theme.glow * 1.4;
      return box(deck, m, 0.85, 0.46, 0.55, 0, 0, 0, 0.2);
    });
    scene.add(deck, stones);
    return { deck, stones, curve, packets, len };
  });

  // A few boats so the water feels alive: processes in transit.
  const boats = [[-16, 14, 1], [17, 17, -1], [-1, -8, 1], [34, -2, 1]].map(([u, v, way], i) => {
    const g = new THREE.Group();
    const p = new Paint(theme);
    box(g, p.mat("#ffffff", { clay: "#ffffff" }), 1.7, 0.36, 0.72, 0, 0.1, 0, 0.18);
    box(g, p.mat(C.coral, { clay: C.coral }), 0.55, 0.42, 0.5, -0.3, 0.44, 0, 0.1);
    const wake = flat(theme.rings[1]);
    for (let k = 1; k < 4; k++) box(g, wake, 0.5, 0.03, 0.2 + k * 0.16, -0.7 - k * 0.8, 0.04, 0, 0.01);
    p.set(1);
    g.position.copy(at(u, v));
    g.rotation.y = way > 0 ? Math.PI / 4 : (-3 * Math.PI) / 4;
    scene.add(g);
    return { g, u, v, way, i };
  });

  let levels = levelsFor(0);

  function setDone(done) {
    levels = levelsFor(done);
    islands.forEach((isle, i) => {
      const l = levels[i];
      isle.paints.forEach((p, k) => p.set(isle.spec.parts ? Number(k < l.done) : l.level));
      isle.land.set(l.level);
      isle.flora.set(l.level);
    });
    roads.forEach((r, i) => {
      // A road opens once the project before it is finished.
      const open = levels[i].done === levels[i].total;
      r.deck.visible = open;
      r.stones.visible = !open;
    });
  }

  function render(time = 0) {
    for (const r of roads)
      r.packets.forEach((m, k) => {
        const t = (k / r.packets.length + (time * 2.2) / r.len) % 1;
        const p = r.curve.getPointAt(t);
        const tg = r.curve.getTangentAt(t);
        m.position.set(p.x, p.y + 0.46, p.z);
        m.rotation.y = -Math.atan2(tg.z, tg.x);
      });
    islands.forEach((isle, i) => {
      const spin = isle.building.userData.spin;
      if (spin) spin.rotation.z = levels[i].level * time * 0.7;
    });
    for (const b of boats) b.g.position.copy(at(b.u + b.way * Math.sin(time * 0.12 + b.i) * 3, b.v));
    gl.render(scene, camera);
  }

  // Where to hang HTML labels, in CSS pixels.
  function project(u, v, y = 0) {
    const p = at(u, v, y).project(camera);
    return { x: ((p.x + 1) / 2) * width, y: ((1 - p.y) / 2) * height };
  }

  const raycaster = new THREE.Raycaster();
  function pick(x, y) {
    raycaster.setFromCamera(new THREE.Vector2((x / width) * 2 - 1, -(y / height) * 2 + 1), camera);
    const hit = raycaster.intersectObjects(islands.map((i) => i.group), true)[0];
    if (!hit) return null;
    return islands.findIndex((i) => {
      for (let o = hit.object; o; o = o.parent) if (o === i.group) return true;
      return false;
    });
  }

  return { setDone, render, project, pick, levels: () => levels };
}
