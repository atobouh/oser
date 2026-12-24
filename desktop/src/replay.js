// "Watch your program": argv rides a belt through the learner's own loop.
import * as THREE from "three";
import { THEMES, C, Paint, box, cyl, lights, isoCamera, renderer, at } from "./kit.js";

export const ARGS = ["./say", "a", "", "b"];

export function createReplay(canvas, width, height) {
  const theme = THEMES.day;
  const scene = new THREE.Scene();
  const stage = "#bfe6e4";
  scene.background = new THREE.Color(stage);
  lights(scene, theme, 20, 1.5);
  const camera = isoCamera(18, width / height, at(0.2, 1.3, 0.6));
  const gl = renderer(canvas, width, height);

  const p = new Paint(theme);
  const paint = (c) => p.mat(c, { clay: c });
  const world = new THREE.Group();
  // Turn the set so the belt runs left to right on screen.
  world.rotation.y = Math.PI / 4 - 0.42;
  scene.add(world);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: stage, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  floor.receiveShadow = true;
  scene.add(floor);

  box(world, paint("#3a4466"), 21, 0.7, 2.6, 0, 0.5, 0, 0.3);
  for (let x = -9.8; x < 10; x += 0.9) box(world, paint("#4c587f"), 0.16, 0.08, 2.2, x, 1.2, 0, 0.03);
  for (const x of [-9.5, -4.5, 0.5, 5.5, 9.5])
    for (const z of [-0.9, 0.9]) cyl(world, paint("#2c3454"), 0.22, 0.22, 0.5, x, 0, z, 12);

  // The gate is the loop body: it prints whatever passes through.
  const gate = paint(C.coral);
  box(world, gate, 1.1, 4.6, 0.8, 2.2, 0, -2);
  box(world, gate, 1.1, 4.6, 0.8, 2.2, 0, 2);
  box(world, gate, 1.5, 1.2, 5, 2.2, 4.4, 0, 0.3);
  box(world, paint(C.sun), 0.5, 0.5, 0.5, 2.2, 5.6, 0, 0.25);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(4, 3.2), new THREE.MeshBasicMaterial({ color: C.sun, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
  beam.rotation.y = Math.PI / 2;
  beam.position.set(2.2, 2.8, 0);
  world.add(beam);

  // Bin for arguments the code threw away.
  const bin = paint("#ffffff");
  box(world, bin, 3, 0.2, 2.6, -1.8, 0, 3.6);
  for (const [w, d, x, z] of [[3, 0.2, -1.8, 4.9], [3, 0.2, -1.8, 2.3], [0.2, 2.6, -3.3, 3.6], [0.2, 2.6, -0.3, 3.6]]) box(world, bin, w, 1, d, x, 0, z);

  const colors = [C.cream, C.cobalt, C.rose, C.leaf];
  const crates = ARGS.map((text, i) => {
    const g = new THREE.Group();
    const m = paint(colors[i]);
    if (text) box(g, m, 2.1, 1.7, 1.9, 0, 0, 0, 0.22);
    else {
      box(g, m, 2.1, 0.2, 1.9);
      for (const [w, d, x, z] of [[2.1, 0.18, 0, 0.86], [2.1, 0.18, 0, -0.86], [0.18, 1.9, 0.96, 0], [0.18, 1.9, -0.96, 0]]) box(g, m, w, 1.3, d, x, 0, z, 0.06);
    }
    world.add(g);
    return g;
  });
  // The program name never rides the belt: the loop starts at i = 1.
  box(world, paint("#ffffff"), 2.8, 0.5, 2.6, 6.4, 0, -4.2, 0.2);

  // Where each crate rests at the moment the empty one is rejected.
  const poses = [
    { x: 6.4, y: 0.5, z: -4.2, tilt: 0 },
    { x: 6.2, y: 1.2, z: 0, tilt: 0 },
    { x: -1.8, y: 1.0, z: 2.9, tilt: 0.55 },
    { x: -6.2, y: 1.2, z: 0, tilt: 0 },
  ];

  function render(time = 0) {
    crates.forEach((g, i) => {
      const q = poses[i];
      const bob = i === 2 ? Math.sin(time * 3) * 0.12 : 0;
      g.position.set(q.x, q.y + bob, q.z);
      g.rotation.set(q.tilt, 0, q.tilt * 0.5);
    });
    gl.render(scene, camera);
  }

  function anchor(i) {
    const v = new THREE.Vector3(0, 2.5, 0);
    crates[i].localToWorld(v);
    v.project(camera);
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height };
  }

  return { render, anchor };
}
