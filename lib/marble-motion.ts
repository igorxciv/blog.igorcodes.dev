import { type BillingScenario, billingOutcome } from "./billing-lookup";
import { type Placement, sequences } from "./trio-trace";

export type Board =
  | { kind: "trio"; placement: Placement }
  | { kind: "billing"; scenario: BillingScenario };

export type Point = { x: number; z: number };
export const trioBeat = 1.24;
export const impact = 0.72;
export const billingDuration = 3.3;

export function trioPads(placement: Placement) {
  return sequences[placement].map(({ task }, i) => ({
    x: (i - 1.5) * 3.08,
    z: task === "main" ? -2.15 : 2.15,
  }));
}

export const provider = { x: 0, z: -3.95 };
export const outlets = [
  { x: -4.25, z: 3.05 },
  { x: 0, z: 3.05 },
  { x: 4.25, z: 3.05 },
] as const;

export function priceGates(scenario: BillingScenario) {
  const { recognized } = billingOutcome(scenario);
  const gates = [
    {
      x: scenario.lookup === "shared" ? 0 : -4.25,
      z: -0.65,
      open: recognized.onboarding,
    },
    { x: 0, z: -0.65, open: recognized.account },
    { x: 4.25, z: -0.65, open: recognized.downgrade },
  ] as const;
  return scenario.lookup === "shared" ? gates.slice(0, 1) : gates;
}

export function clamp(t: number) {
  return Math.max(0, Math.min(1, t));
}

// Ballistic flight between equal-height contacts. Each rebound loses speed,
// so the flight time scales with restitution and the height with its square.
export function bounce(time: number, flight: number) {
  let t = time;
  let duration = flight;
  for (let i = 0; i < 4; i++) {
    if (t <= duration) {
      return 0.5 * 25 * Math.max(0, t) * (duration - t);
    }
    t -= duration;
    duration *= 0.34;
  }
  return 0;
}

function travel(a: Point, b: Point, t: number) {
  return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
}

// A frame scheduled during a paint can share an earlier timestamp than
// performance.now(). Do not rewind the simulation or skip over a landing.
export function frameSeconds(now: number, previous: number) {
  return Math.max(0, Math.min(0.1, (now - previous) / 1000));
}

export function trioStep(time: number) {
  return Math.min(4, Math.max(0, 1 + Math.floor((time - impact) / trioBeat)));
}

export const queue = { x: -4.62, z: 2.15 };

export function trioMotion(placement: Placement, time: number) {
  const pads = trioPads(placement);
  const jobIndex = placement === "inside" ? 3 : 2;
  const start = Math.max(0, Math.min(2, Math.floor(time / trioBeat)));
  const mainIndex =
    placement === "outside" && time >= 3 * trioBeat
      ? 3
      : Math.min(start, jobIndex - 1);
  const t = time - mainIndex * trioBeat;
  const target = pads[mainIndex] as Point;
  const from = pads[mainIndex === 3 ? 1 : mainIndex - 1] ?? target;
  const roll = clamp((time - jobIndex * trioBeat) / impact);
  const drop = time - impact;
  return {
    main: {
      ...travel(from, target, clamp(t / impact)),
      height:
        mainIndex === 0
          ? bounce(t * 0.5 + impact / 2, impact)
          : bounce(t, impact),
    },
    job: {
      ...travel(queue, pads[jobIndex] as Point, roll * roll * (3 - 2 * roll)),
      height: bounce(drop + 0.28, 0.56),
      visible: drop >= 0,
    },
    gate: clamp((time - jobIndex * trioBeat + 0.28) / 0.28),
  };
}

// The plan fixture starts downstream of the price check. An unrecognized
// provider event hits the closed gate and rebounds along the incoming rail.
export function billingMotion(
  scenario: BillingScenario,
  test: boolean,
  time: number,
) {
  const gate = priceGates(scenario)[0] as Point & { open: boolean };
  const setup = outlets[0];
  const bypass = test && scenario.input === "plan";
  const start = bypass ? { x: setup.x, z: 0.7 } : provider;
  const t = Math.max(0, time - (test ? 0.36 : 0));
  const approach = clamp(t / 1.1);
  let point: Point;
  let height = 0;
  if (bypass) {
    point = travel(start, setup, clamp((t - 0.4) / 1.05));
    height = bounce(t + 0.4, 0.8);
  } else if (!gate.open) {
    const after = Math.max(0, t - 1.1);
    const hit = 1 - 0.57 / (gate.z - provider.z);
    // Reverse velocity at impact, then lose speed to rolling resistance.
    const rebound = 0.22 * (1 - Math.exp(-4 * after));
    point = travel(start, gate, hit * (approach ** 2 - rebound));
  } else if (t < 1.1) {
    point = travel(start, gate, approach ** 2);
  } else {
    const u = clamp((t - 1.1) / 1.2);
    point = travel(gate, setup, 1 - (1 - u) ** 2);
  }
  return { x: point.x + (test ? 0.44 : -0.44), z: point.z, height };
}
