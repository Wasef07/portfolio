/* The seagrass meadow and light shafts behind the About text. */
import { clamp, rnd } from "./fish";

type Blade = {
  x: number; h: number; w: number; lean: number; ph: number; sp: number;
  layer: number; delay: number; tip: string;
};
type Ray = { off: number; w: number; al: number; sp: number; ph: number };
type Speck = { x: number; y: number; r: number; sp: number; ph: number };
export type MeadowData = { W: number; H: number; blades: Blade[]; rays: Ray[]; specks: Speck[] };

// three layers of grass: dark and far, mid, bright and near
const LAYERS = [
  { stops: ["#0B3948", "#1D6B52", "#4E9F7A"], alpha: 0.85 },
  { stops: ["#0F4A2C", "#2C8A3F", "#8CC860"], alpha: 0.95 },
  { stops: ["#0E4D2A", "#379A3F", "#B8E06C"], alpha: 1 },
];

export function buildMeadow(W: number, H: number): MeadowData {
  const narrow = W < 600;
  const base = Math.max(110, Math.min(230, H * 0.22)) * (narrow ? 0.7 : 1);
  const count = narrow ? 90 : 190;
  const blades: Blade[] = [];
  for (let i = 0; i < count; i++) {
    const layer = i < count * 0.4 ? 0 : i < count * 0.75 ? 1 : 2;
    const x = rnd(-20, W + 20);
    // grass is shorter in the middle so the text sits in a clearing
    const edge = Math.pow(Math.abs(x - W / 2) / (W / 2), 1.4);
    const hf = (narrow ? 0.6 : 0.5) + (narrow ? 0.45 : 1) * edge;
    const h = base * hf * rnd(0.7, 1.3) * (layer === 0 ? 0.8 : layer === 2 ? 1.08 : 1);
    blades.push({
      x, h,
      w: rnd(7, 15) * (layer === 2 ? 1.25 : 1) * (narrow ? 0.8 : 1),
      lean: rnd(-0.2, 0.2) + (x < W / 2 ? -1 : 1) * edge * 0.08,
      ph: rnd(0, 6.283),
      sp: rnd(0.8, 1.4),
      layer,
      delay: layer * 0.08 + rnd(0, 0.4),
      tip: Math.random() < 0.4 && layer > 0 ? "#D6E88A" : LAYERS[layer].stops[2],
    });
  }
  blades.sort((a, b) => a.layer - b.layer);

  const rays: Ray[] = [];
  for (let i = 0; i < 11; i++)
    rays.push({ off: rnd(-0.6, 0.6), w: rnd(0.02, 0.07), al: rnd(0.07, 0.14), sp: rnd(0.6, 1.4), ph: rnd(0, 6.283) });

  const specks: Speck[] = [];
  for (let i = 0; i < (narrow ? 25 : 45); i++)
    specks.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(0.8, 2.2), sp: rnd(0.08, 0.3), ph: rnd(0, 6.283) });

  return { W, H, blades, rays, specks };
}

// t = time in ms, G = how far the visitor has scrolled into the section (0 to 1)
export function drawMeadow(m: CanvasRenderingContext2D, d: MeadowData, t: number, G: number) {
  const { W, H, blades, rays, specks } = d;
  const bottom = H + 4;
  const ge = G * G * (3 - 2 * G); // eased, so the grass grows as you scroll in
  m.clearRect(0, 0, W, H);

  // sunlight from above: a soft glow and slowly shifting shafts
  m.globalCompositeOperation = "lighter";
  const sx = W * 0.46;
  const sy = -H * 0.12;
  const gl = m.createRadialGradient(sx, 0, 0, sx, 0, H * 0.85);
  gl.addColorStop(0, `rgba(120,200,255,${0.3 * ge})`);
  gl.addColorStop(1, "rgba(120,200,255,0)");
  m.fillStyle = gl;
  m.fillRect(0, 0, W, H);
  for (const r of rays) {
    const ang = Math.PI / 2 + r.off;
    const D = H * 1.7;
    const al = r.al * ge * (0.65 + 0.35 * Math.sin(t * 0.0006 * r.sp + r.ph));
    const ex = sx + Math.cos(ang) * D;
    const ey = sy + Math.sin(ang) * D;
    const g = m.createLinearGradient(sx, sy, ex, ey);
    g.addColorStop(0, `rgba(175,228,255,${al})`);
    g.addColorStop(0.55, `rgba(175,228,255,${al * 0.45})`);
    g.addColorStop(1, "rgba(175,228,255,0)");
    m.fillStyle = g;
    m.beginPath();
    m.moveTo(sx, sy);
    m.lineTo(sx + Math.cos(ang - r.w) * D, sy + Math.sin(ang - r.w) * D);
    m.lineTo(sx + Math.cos(ang + r.w) * D, sy + Math.sin(ang + r.w) * D);
    m.closePath();
    m.fill();
  }
  m.globalCompositeOperation = "source-over";

  // tiny drifting particles in the water
  m.fillStyle = `rgba(220,240,255,${0.35 * ge})`;
  for (const s of specks) {
    let y = (s.y - t * 0.02 * s.sp * 10) % H;
    if (y < 0) y += H;
    const x = s.x + Math.sin(t * 0.0006 + s.ph) * 12;
    m.beginPath();
    m.arc(x, y, s.r, 0, 6.283);
    m.fill();
  }

  // the grass: each blade is a tapering strip that sways with the current
  const seg = 12;
  const L: number[] = new Array(seg + 1);
  const R: number[] = new Array(seg + 1);
  const Y: number[] = new Array(seg + 1);
  for (const b of blades) {
    let gr = clamp((ge * 1.4 - b.delay) / 0.6, 0, 1);
    gr = 1 - Math.pow(1 - gr, 3);
    const h = b.h * gr;
    if (h < 2) continue;
    for (let s = 0; s <= seg; s++) {
      const u = s / seg;
      const cur = Math.sin(t * 0.0007 - b.x * 0.0035) * 0.09 + Math.sin(t * 0.0013 - b.x * 0.0021 + 1.3) * 0.04;
      const own = Math.sin(t * 0.0015 * b.sp + b.ph - u * 1.6) * 0.05;
      const off = (b.lean * Math.pow(u, 1.3) + (cur + own) * u * u) * h;
      const x = b.x + off;
      const wd = b.w * (1 - Math.pow(u, 0.85)) * 0.5 + (u < 1 ? 0.2 : 0);
      L[s] = x - wd;
      R[s] = x + wd;
      Y[s] = bottom - h * u * (1 - 0.12 * Math.abs(off / h));
    }
    const st = LAYERS[b.layer].stops;
    const g2 = m.createLinearGradient(0, bottom, 0, bottom - h);
    g2.addColorStop(0, st[0]);
    g2.addColorStop(0.55, st[1]);
    g2.addColorStop(1, b.tip);
    m.globalAlpha = LAYERS[b.layer].alpha;
    m.fillStyle = g2;
    m.beginPath();
    m.moveTo(L[0], Y[0]);
    for (let s = 1; s <= seg; s++) m.lineTo(L[s], Y[s]);
    for (let s = seg; s >= 0; s--) m.lineTo(R[s], Y[s]);
    m.closePath();
    m.fill();
    if (b.layer === 2) {
      m.strokeStyle = "rgba(220,255,200,.16)";
      m.lineWidth = 1;
      m.stroke();
    }
  }
  m.globalAlpha = 1;

  // the base of the meadow sinks into exactly the colour the next section starts with
  const sh = m.createLinearGradient(0, H * 0.72, 0, H);
  sh.addColorStop(0, "rgba(8,47,82,0)");
  sh.addColorStop(1, "rgb(8,47,82)");
  m.fillStyle = sh;
  m.fillRect(0, H * 0.72, W, H * 0.28);
}