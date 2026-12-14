import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  type Board,
  billingMotion,
  clamp,
  impact,
  outlets,
  type Point,
  priceGates,
  provider,
  queue,
  trioBeat,
  trioMotion,
  trioPads,
} from "@/lib/marble-motion";

const cyan = 0x19e1f9;
const amber = 0xffac32;
const red = 0xff5743;
const steel = 0x97aec3;
const graphite = 0x24364a;
const dark = 0x0c1726;

export function createBoard(board: Board) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101721);
  const camera = new THREE.OrthographicCamera(-7, 7, 4.5, -4.5, 0.1, 55);
  const key = new THREE.DirectionalLight(0xfff4e4, 2.5);
  key.position.set(-6, 10, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -9,
    right: 9,
    bottom: -9,
    top: 9,
    near: 0.1,
    far: 32,
  });
  key.shadow.normalBias = 0.025;
  const rim = new THREE.DirectionalLight(0xb8eaff, 2.3);
  rim.position.set(2, 4, -7);
  scene.add(new THREE.HemisphereLight(0xe8f4ff, 0x697dad, 1.25), key, rim);

  const materials = new Map<number, THREE.MeshPhongMaterial>();
  function mesh(
    shape: THREE.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
  ) {
    let material = materials.get(color);
    if (!material) {
      material = new THREE.MeshPhongMaterial({
        color,
        shininess: 55,
        specular: color === graphite || color === dark ? 0x101621 : 0x535c66,
      });
      materials.set(color, material);
    }
    const object = new THREE.Mesh(shape, material);
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    scene.add(object);
    return object;
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    r = 0.06,
  ) {
    return mesh(new RoundedBoxGeometry(w, h, d, 2, r), color, x, y, z);
  }
  function ring(
    p: Point,
    y: number,
    size: number,
    thickness: number,
    color: number,
  ) {
    const hoop = mesh(
      new THREE.TorusGeometry(size, thickness, 8, 48),
      color,
      p.x,
      y,
      p.z,
    );
    hoop.rotation.x = -Math.PI / 2;
    return hoop;
  }
  function pad(p: Point, color: number, r = 0.8) {
    mesh(new THREE.CylinderGeometry(r, r + 0.1, 0.2, 48), dark, p.x, 0.1, p.z);
    ring(p, 0.21, r - 0.07, 0.055, steel);
    mesh(
      new THREE.CylinderGeometry(r - 0.15, r - 0.15, 0.15, 48),
      graphite,
      p.x,
      0.235,
      p.z,
    );
    return ring(p, 0.31, r - 0.23, 0.05, color);
  }
  function rail(a: Point, b: Point, width: number) {
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const length = dz || Math.abs(dx);
    const horizontal = dz === 0;
    for (const side of [-1, 0, 1]) {
      const bar = box(
        (a.x + b.x) / 2 + (horizontal ? 0 : side * width),
        0.065,
        (a.z + b.z) / 2 + (horizontal ? side * width : 0),
        side === 0 ? width * 2 : 0.085,
        side === 0 ? 0.1 : 0.19,
        length,
        side === 0 ? dark : steel,
      );
      if (horizontal) {
        bar.rotation.y = Math.PI / 2;
      } else {
        bar.geometry.applyMatrix4(
          new THREE.Matrix4().makeShear(0, 0, 0, 0, dx / dz, 0),
        );
      }
    }
  }
  function ball(color: number) {
    const marble = mesh(
      new THREE.SphereGeometry(0.385, 40, 24),
      color,
      0,
      0,
      0,
    );
    marble.material.shininess = 18;
    const stripe = ring({ x: 0, z: 0 }, 0, 0.379, 0.021, 0xf4fcff);
    marble.add(stripe);
    stripe.rotation.x = 0.36;
    return ({
      x,
      z,
      height,
      visible = true,
    }: Point & { height: number; visible?: boolean }) => {
      marble.visible = visible;
      marble.position.set(x, 0.69 + height, z);
      marble.rotation.set(z / 0.385, 0, -x / 0.385);
    };
  }
  function pulse(p: Point, color: number) {
    const wave: THREE.Mesh<THREE.TorusGeometry, THREE.Material> =
      new THREE.Mesh(
        new THREE.TorusGeometry(1, 0.045, 8, 48),
        new THREE.MeshBasicMaterial({ color, transparent: true }),
      );
    wave.rotation.x = -Math.PI / 2;
    wave.position.set(p.x, 0.32, p.z);
    scene.add(wave);
    wave.visible = false;
    return (age: number) => {
      wave.visible = age >= 0 && age < 0.48;
      if (wave.visible) {
        const t = age / 0.48;
        wave.scale.setScalar(0.6 + t * 0.8);
        wave.material.opacity = 1 - t;
      }
    };
  }

  // The board and the rails share an orthographic camera, so the labels stay
  // legible across screen sizes and the preview can use the same projection.
  box(0, -0.42, 0, 13.2, 0.62, 10.35, dark, 0.3);
  box(0, -0.22, 0, 13, 0.44, 10.15, graphite, 0.2);
  for (const x of [-6.14, 6.14]) {
    for (const z of [-4.63, 4.63]) {
      mesh(
        new THREE.CylinderGeometry(0.115, 0.115, 0.06, 16),
        steel,
        x,
        0.035,
        z,
      );
      box(x, 0.07, z, 0.16, 0.015, 0.034, dark).rotation.y = 0.6;
    }
  }

  function trio(placement: "inside" | "outside") {
    const pads = trioPads(placement);
    const width = placement === "inside" ? 11.6 : 8.5;
    const x = (width - 11.6) / 2;
    for (const side of [-1, 1]) {
      box(x, 0.08, side * 3.9, width, 0.16, 0.07, cyan);
      box(x + (side * width) / 2, 0.08, 0, 0.07, 0.16, 7.8, cyan);
    }
    pad(queue, amber);
    const gate = box(queue.x + 1.18, 0.6, queue.z, 0.22, 0.9, 1.25, amber);
    let last: Point | undefined;
    const waves = pads.map((p) => {
      if (p.z > 0) {
        rail(queue, p, 0.33);
      } else {
        if (last) {
          rail(last, p, 0.33);
        }
        last = p;
      }
      pad(p, p.z > 0 ? amber : cyan);
      return pulse(p, p.z > 0 ? amber : cyan);
    });
    const move = ball(cyan);
    const job = ball(amber);
    return (time: number) => {
      const position = trioMotion(placement, time);
      move(position.main);
      job(position.job);
      gate.position.y = 0.6 - position.gate * 1.1;
      waves.forEach((wave, i) => {
        wave(time - i * trioBeat - impact);
      });
    };
  }

  function billing(scenario: Extract<Board, { kind: "billing" }>["scenario"]) {
    const gates = priceGates(scenario);
    pad(provider, steel, 1.04);
    const arrivals = outlets.map((p, i) => {
      const gate = gates[i] ?? gates[0];
      if (!gate) {
        throw new Error("No price lookup");
      }
      if (gates[i]) {
        rail(provider, gate, 0.83);
      }
      rail(gate, p, 0.83);
      pad(p, i === 0 ? cyan : steel, 1.04);
      return pulse(p, cyan);
    });
    const barriers = gates.map((gate, index) => {
      const color = gate.open ? cyan : red;
      for (const side of [-1, 1]) {
        box(gate.x + side * 1.04, 0.48, gate.z, 0.35, 0.96, 0.64, steel);
        box(gate.x + side * 1.04, 1, gate.z, 0.3, 0.12, 0.51, color);
      }
      const bar = box(gate.x, 0.6, gate.z, 1.88, 0.32, 0.31, color);
      const wave = pulse(gate, color);
      return (time: number) => {
        const t = clamp(time / 0.68);
        bar.position.y = gate.open ? 0.6 - 0.62 * t * t : 0.6;
        if (index === 0) {
          wave(time - 1.1);
        }
      };
    });
    const customer = ball(amber);
    const test = ball(cyan);
    return (time: number) => {
      customer(billingMotion(scenario, false, time));
      test(billingMotion(scenario, true, time));
      barriers.forEach((update) => {
        update(time);
      });
      arrivals[0]?.(
        time -
          (scenario.input === "plan"
            ? 1.81
            : scenario.price === "listed"
              ? 2.66
              : Infinity),
      );
    };
  }

  const update =
    board.kind === "trio" ? trio(board.placement) : billing(board.scenario);
  return {
    draw(renderer: THREE.WebGLRenderer, time: number, turn = 0) {
      camera.position.set(turn * 2, 14, 12);
      camera.lookAt(0, 0, 0);
      update(time);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      key.shadow.dispose();
    },
  };
}

export function createRenderer(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}
