/* Water effects: ripples and food pellets. */
import type { World } from "./swim";

export function drawEffects(cx: CanvasRenderingContext2D, world: World, S: number) {
  cx.lineWidth = 1.5;
  cx.strokeStyle = "#BFE6FF";
  for (const r of world.ripples) {
    cx.globalAlpha = Math.max(0, r.a) * 0.5;
    cx.beginPath();
    cx.ellipse(r.x, r.y, r.r, r.r * 0.7, 0, 0, 6.283);
    cx.stroke();
    cx.beginPath();
    cx.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.62 * 0.7, 0, 0, 6.283);
    cx.stroke();
  }
  for (const p of world.food) {
    cx.globalAlpha = Math.min(1, p.life / 80);
    cx.fillStyle = "#C8934F";
    cx.beginPath();
    cx.arc(p.x, p.y, 3.4 * S + 0.8, 0, 6.283);
    cx.fill();
    cx.fillStyle = "#F0D4A0";
    cx.beginPath();
    cx.arc(p.x - 0.9, p.y - 0.9, 1.3, 0, 6.283);
    cx.fill();
  }
  cx.globalAlpha = 1;
}