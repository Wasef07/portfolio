/* Swimming behaviour: how koi cruise, keep their distance and turn at the edges. */
import { N, clamp, type Fish } from "./fish";

const BEND = 0.08; // the most a koi's body can curve between two neighbouring segments

// Moves every fish one step. Call it at a fixed 60 steps per second.
export function stepFish(fishList: Fish[], W: number, H: number) {
  for (const f of fishList) {
    // koi cruise in long, lazy arcs: the turn rate is kept low so the body never folds
    let des = f.a + Math.sin(f.w) * 0.5;
    const tsp = f.base; // target speed (commit 7 raises it when food is near)
    let mt = 0.008; // max turn per step
    const M = f.L; // start turning this far from an edge
    f.w += 0.012;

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
    f.av += (want - f.av) * 0.06; // smoothed, so turns ease in and out
    f.a += f.av;
    f.sp += (tsp - f.sp) * 0.04;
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
  }
}
