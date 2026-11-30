/* Swimming behaviour: cruising, keeping distance, eating food and fleeing the cursor. */
import { N, clamp, type Fish } from "./fish";

const BEND = 0.08; // the most a koi's body can curve between two neighbouring segments

export type Food = { x: number; y: number; life: number };
export type Ripple = { x: number; y: number; r: number; a: number };
export type Pointer = {
  x: number;
  y: number;
  active: boolean; // is the pointer over the hero?
  lastMove: number; // when it last moved (ms)
  calmUntil: number; // fish ignore the pointer until then, so they can eat
};
export type World = { food: Food[]; ripples: Ripple[]; pointer: Pointer };

export const makeWorld = (): World => ({
  food: [],
  ripples: [],
  pointer: { x: 0, y: 0, active: false, lastMove: 0, calmUntil: 0 },
});

// Moves every fish one step. Call it at a fixed 60 steps per second.
// S is the size scale (smaller on phones) and now is performance.now().
export function stepFish(
  fishList: Fish[], world: World, W: number, H: number, S: number, now: number,
) {
  const { food, ripples, pointer } = world;
  const scared = pointer.active && now - pointer.lastMove < 700 && now > pointer.calmUntil;
  const FOOD_R = 230 * S;
  const FLEE_R = 170 * S;

  for (const f of fishList) {
    // koi cruise in long, lazy arcs: the turn rate is kept low so the body never folds
    let des = f.a + Math.sin(f.w) * 0.5;
    let tsp = f.base; // target speed
    let mt = 0.008; // max turn per step
    let fleeing = false;
    const M = f.L; // start turning this far from an edge
    f.w += 0.012;

    // only fish close to a pellet swim to it, and they slow down as they get near
    let best = 1e9;
    let tx: number | undefined;
    let ty: number | undefined;
    for (const p of food) {
      const d = Math.hypot(p.x - f.x, p.y - f.y);
      if (d < best && d < FOOD_R) {
        best = d;
        tx = p.x;
        ty = p.y;
      }
    }
    if (tx !== undefined && ty !== undefined) {
      des = Math.atan2(ty - f.y, tx - f.x);
      tsp = best < 90 * S ? 1 : 1.9;
      mt = 0.022;
    }

    // a little personal space
    let sx = 0;
    let sy = 0;
    const pr = f.L * 0.4;
    for (const g of fishList) {
      if (g === f) continue;
      const dx = f.x - g.x;
      const dy = f.y - g.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < pr) {
        sx += (dx / d) * (1 - d / pr);
        sy += (dy / d) * (1 - d / pr);
      }
    }
    let vx = Math.cos(des) + sx * 1.5;
    let vy = Math.sin(des) + sy * 1.5;
    if (sx || sy) mt = Math.max(mt, 0.012);
    des = Math.atan2(vy, vx);

    // moving the cursor over them scares nearby fish away
    if (scared) {
      const dm = Math.hypot(f.x - pointer.x, f.y - pointer.y);
      if (dm < FLEE_R) {
        des = Math.atan2(f.y - pointer.y, f.x - pointer.x);
        tsp = 2.8;
        mt = 0.04;
        fleeing = true;
      }
    }

    // start turning early when approaching an edge
    const ox = (f.x < M ? (M - f.x) / M : 0) - (f.x > W - M ? (f.x - (W - M)) / M : 0);
    const oy = (f.y < M ? (M - f.y) / M : 0) - (f.y > H - M ? (f.y - (H - M)) / M : 0);
    if (ox || oy) {
      vx = Math.cos(des) + ox * 2.4;
      vy = Math.sin(des) + oy * 2.4;
      des = Math.atan2(vy, vx);
      mt = Math.max(mt, 0.018);
    }

    let d2 = des - f.a;
    d2 = Math.atan2(Math.sin(d2), Math.cos(d2));
    const want = clamp(d2 * 0.06, -mt, mt);
    f.av += (want - f.av) * (fleeing ? 0.2 : 0.06); // smoothed, so turns ease in and out
    f.a += f.av;
    f.sp += (tsp - f.sp) * (fleeing ? 0.12 : 0.04);
    f.x = clamp(f.x + Math.cos(f.a) * f.sp, 10, W - 10);
    f.y = clamp(f.y + Math.sin(f.a) * f.sp, 10, H - 10);
    f.ph += 0.04 + f.sp * 0.05;
    f.pf += 0.03 + f.sp * 0.03;

    // the head leads and the body follows, but each joint can only bend a little
    let pv = f.s[0];
    let pa = f.a;
    pv.x = f.x;
    pv.y = f.y;
    for (let i = 1; i < N; i++) {
      const s = f.s[i];
      let ang = Math.atan2(pv.y - s.y, pv.x - s.x);
      let da = ang - pa;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      da = clamp(da, -BEND, BEND);
      ang = pa + da;
      s.x = pv.x - Math.cos(ang) * f.seg;
      s.y = pv.y - Math.sin(ang) * f.seg;
      pa = ang;
      pv = s;
    }

    // a fish that reaches a pellet eats it and leaves a small ripple
    for (let j = food.length - 1; j >= 0; j--) {
      if (Math.hypot(food[j].x - f.x, food[j].y - f.y) < 14 * S) {
        ripples.push({ x: food[j].x, y: food[j].y, r: 2, a: 0.7 });
        food.splice(j, 1);
      }
    }
  }

  // pellets sink out of sight after a while, and ripples spread and fade
  for (let j = food.length - 1; j >= 0; j--) {
    food[j].life--;
    if (food[j].life <= 0) food.splice(j, 1);
  }
  for (let j = ripples.length - 1; j >= 0; j--) {
    ripples[j].r += 1.1;
    ripples[j].a -= 0.012;
    if (ripples[j].a <= 0) ripples.splice(j, 1);
  }
}