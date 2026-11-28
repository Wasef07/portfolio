/* Lily pads that float on top of the pond. */
import { rnd } from "./fish";

type Ctx = CanvasRenderingContext2D;
export type Pad = { x: number; y: number; r: number; rot: number; k: number };

// pads stay out of the middle so they never sit behind your name
export function makePads(W: number, H: number, S: number): Pad[] {
  const pads: Pad[] = [];
  const want = W < 600 ? 3 : 5;
  let tries = 0;
  while (pads.length < want && tries++ < 80) {
    const r = rnd(26, 44) * S;
    const x = rnd(r, W - r);
    const y = rnd(H * 0.1, H * 0.78);
    if (Math.abs(x - W / 2) > W * 0.34) pads.push({ x, y, r, rot: rnd(0, 6.283), k: pads.length });
  }
  return pads;
}

export function drawPads(cx: Ctx, pads: Pad[], t: number) {
  cx.globalAlpha = 0.85;
  for (const p of pads) {
    const r = p.r * (1 + Math.sin(t * 0.0009 + p.k) * 0.012);
    cx.save();
    cx.translate(p.x, p.y);
    cx.rotate(p.rot);
    cx.fillStyle = "rgba(0,8,16,.3)";
    cx.beginPath();
    cx.ellipse(6, 9, r, r * 0.96, 0, 0, 6.283);
    cx.fill();
    const g = cx.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r);
    g.addColorStop(0, "#3F8F58");
    g.addColorStop(1, "#1F5A3A");
    cx.fillStyle = g;
    cx.beginPath();
    cx.moveTo(0, 0);
    cx.arc(0, 0, r, 0.28, 6.283 - 0.28);
    cx.closePath();
    cx.fill();
    cx.strokeStyle = "rgba(10,40,25,.6)";
    cx.lineWidth = 1.2;
    cx.stroke();
    cx.strokeStyle = "rgba(255,255,255,.12)";
    cx.lineWidth = 1;
    for (let i = 0; i < 7; i++) {
      const a = 0.6 + i * 0.85;
      cx.beginPath();
      cx.moveTo(0, 0);
      cx.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92);
      cx.stroke();
    }
    cx.restore();
  }
  cx.globalAlpha = 1;
}
