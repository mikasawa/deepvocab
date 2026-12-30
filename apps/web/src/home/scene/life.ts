/** What moves: eye stalks on springs, a head that follows them, a drop now and then, the lamp. */
import { add, clamp, length, mix3, mul, smoothstep, sub, type Vec3 } from './maths';
import { STALK_ROOTS } from './snail';

interface Stalk {
  root: Vec3;
  rest: Vec3;
  /** Middle control point of the curve at rest. */
  bend: Vec3;
  radius: number;
  bulb: number;
  /** 1 for an eye, 0 for a feeler. */
  eye: 0 | 1;
  tip: [number, number, number];
  speed: [number, number, number];
  /** 1 is fully out. */
  reach: number;
  reachSpeed: number;
}

const root = (i: number): Vec3 => STALK_ROOTS[i] ?? [0, 0, 0];
const stalk = (
  i: number,
  rest: Vec3,
  bend: Vec3,
  radius: number,
  bulb: number,
  eye: 0 | 1,
): Stalk => ({
  root: root(i),
  rest,
  bend,
  radius,
  bulb,
  eye,
  tip: [...rest],
  speed: [0, 0, 0],
  reach: 1,
  reachSpeed: 0,
});

/** How far the skin at a point follows the head. Mirrors `sway()` in the shaders. */
const follow = (p: Vec3) => smoothstep(0.75, 1.95, p[0]) * smoothstep(0.12, 0.75, p[1]);

/** Seconds of small movements after the last visit from a hand, before the page goes to sleep. */
const AWAKE = 35;

export interface StalkPose {
  a: Vec3;
  b: Vec3;
  c: Vec3;
  radius: number;
  bulb: number;
  eye: 0 | 1;
}

export class Life {
  private readonly stalks: Stalk[] = [
    stalk(0, [2.0, 2.12, 0.42], [1.7, 1.72, 0.27], 0.066, 0.083, 1),
    stalk(1, [2.3, 1.95, -0.22], [1.84, 1.72, -0.1], 0.063, 0.08, 1),
    stalk(2, [2.29, 0.8, 0.27], [2.17, 0.95, 0.22], 0.04, 0.038, 0),
    stalk(3, [2.33, 0.83, -0.06], [2.19, 0.97, -0.01], 0.038, 0.036, 0),
  ];
  private look: Vec3 | undefined;
  private head: [number, number, number] = [0, 0, 0];
  private headSpeed: [number, number, number] = [0, 0, 0];
  private glance: { at: Vec3; left: number } | undefined;
  /** Seconds since a hand was last here. */
  private rest = 0;
  private next = 2.5;
  private beat = 0;
  /** A drop in the puddle: where, how old, how strong. */
  drip = { x: -1.6, z: 3.3, age: 0, strength: 0 };
  lamp = 1;
  lampGoal = 1;
  /** Phase of the cat's tail, and how much of its swing is left. */
  tail = 0;
  private swing = 0;
  /** Turned off for stills and for people who asked for less motion. */
  gestures = false;

  /** Something happened: stay awake for a while longer. */
  wake(): void {
    this.rest = 0;
  }
  lookAt(p: Vec3 | undefined): void {
    this.look = p;
    if (p) this.wake();
  }
  /** Pulls the eyes in, as a snail does when something is new. */
  startle(amount = 1, only?: number): void {
    this.stalks.forEach((s, i) => {
      if (only === undefined || only === i) s.reachSpeed -= (s.eye ? 5.2 : 3) * amount;
    });
  }
  settle(): void {
    for (const s of this.stalks) {
      s.tip = [...s.rest];
      s.speed = [0, 0, 0];
      s.reach = 1;
      s.reachSpeed = 0;
    }
    this.head = [0, 0, 0];
    this.headSpeed = [0, 0, 0];
    this.drip.strength = 0;
    this.swing = 0;
    this.tail = 0;
    this.lamp = this.lampGoal;
  }
  /** Is a gesture still to come? The page may only go to sleep when none is. */
  get awake(): boolean {
    return this.gestures && this.rest < AWAKE;
  }
  /** Seconds until the next gesture. */
  get due(): number {
    return this.next;
  }
  /** Time went by without anybody drawing. It counts towards the next gesture and nothing else. */
  pass(seconds: number): void {
    this.rest += seconds;
    this.next = Math.max(0, this.next - seconds);
  }
  get sway(): Vec3 {
    return this.head;
  }

  private gesture(): void {
    const turn = this.beat++ % 6;
    if (turn === 0 || turn === 4) this.startle(0.75, this.beat % 2);
    else if (turn === 3) this.swing = 2;
    else if (turn === 1) this.drip = { x: -1.6, z: 3.3, age: 0, strength: 1 };
    else {
      const side = turn === 2 ? 1 : -1;
      this.glance = { at: [3.4, 1.5 + 0.5 * side, 2.2 * side], left: 1.6 };
    }
  }

  /** Moves everything on by `dt` seconds. Returns true while anything is visibly moving. */
  tick(dt: number): boolean {
    let moving = false;
    this.rest += dt;
    if (this.awake) {
      this.next -= dt;
      if (this.next <= 0) {
        this.next = 3.4 + ((this.beat * 7) % 5) * 0.6;
        this.gesture();
      }
    }
    if (this.glance) {
      this.glance.left -= dt;
      if (this.glance.left <= 0) this.glance = undefined;
    }
    if (this.drip.strength > 0) {
      this.drip.age += dt;
      this.drip.strength = Math.max(0, 1 - this.drip.age / 1.9);
      moving = true;
    }
    if (this.swing > 0) {
      this.swing -= dt;
      // two flicks, ending where they began
      this.tail = Math.sin(Math.max(this.swing, 0) * Math.PI * 2) * 1.4 * Math.min(1, this.swing);
      if (this.swing <= 0) this.tail = 0;
      moving = true;
    }
    if (this.lamp !== this.lampGoal) {
      const d = this.lampGoal - this.lamp;
      this.lamp = Math.abs(d) < 0.01 ? this.lampGoal : this.lamp + d * (1 - Math.exp(-dt * 9));
      moving = true;
    }

    const target = this.glance?.at ?? this.look;
    const steps = 2;
    const h = Math.min(dt, 0.033) / steps;
    const from = root(0);
    const toLook = target ? sub(target, from) : undefined;
    const far = toLook ? length(toLook) || 1 : 1;
    const lean: Vec3 = toLook ? mul(toLook, (0.1 * Math.min(1, far / 1.5)) / far) : [0, 0, 0];
    let speed = 0;
    for (let q = 0; q < steps; q++) {
      for (const k of [0, 1, 2] as const) {
        this.headSpeed[k] += ((lean[k] - this.head[k]) * 26 - this.headSpeed[k] * 9) * h;
        this.head[k] += this.headSpeed[k] * h;
        speed += Math.abs(this.headSpeed[k]) * 3;
      }
      for (const s of this.stalks) {
        let goal = add(s.rest, this.head);
        if (toLook) {
          goal = add(goal, mul(toLook, ((s.eye ? 0.34 : 0.1) * Math.min(1, far / 1.5)) / far));
          if (goal[2] < s.rest[2] - 0.15) goal = [goal[0], goal[1], s.rest[2] - 0.15];
        }
        const pulled = mix3(this.rootOf(s), goal, s.reach);
        s.reachSpeed += ((1 - s.reach) * 42 - s.reachSpeed * 11) * h;
        s.reach = clamp(s.reach + s.reachSpeed * h, 0.25, 1.1);
        speed += Math.abs(s.reachSpeed);
        for (const k of [0, 1, 2] as const) {
          s.speed[k] += ((pulled[k] - s.tip[k]) * 95 - s.speed[k] * 15) * h;
          s.tip[k] += s.speed[k] * h;
          speed += Math.abs(s.speed[k]);
        }
      }
    }
    return moving || speed > 0.03;
  }

  private rootOf(s: Stalk): Vec3 {
    return add(s.root, mul(this.head, follow(s.root)));
  }

  poses(): StalkPose[] {
    return this.stalks.map((s) => {
      const a = this.rootOf(s);
      const bent = add(s.bend, add(this.head, mul(sub(s.tip, add(s.rest, this.head)), 0.35)));
      return {
        a,
        b: mix3(a, bent, clamp(s.reach, 0.3, 1)),
        c: s.tip,
        radius: s.radius,
        bulb: s.bulb,
        eye: s.eye,
      };
    });
  }
}
