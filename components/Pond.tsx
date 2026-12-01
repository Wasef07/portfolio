"use client";

import { useEffect, useRef } from "react";
import { drawFish, makeFish, rnd, type Fish } from "@/lib/koi/fish";
import { makeWorld, stepFish } from "@/lib/koi/swim";
import { drawEffects } from "@/lib/koi/effects";
import { drawPads, makePads, type Pad } from "@/lib/koi/pads";

const FISH_ALPHA = 0.68; // fish are kept soft so the name stays in front
const STEP_MS = 1000 / 60; // the swimming rules run at a fixed 60 steps per second

export default function Pond() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    if (!canvas || !hero) return;
    const main = canvas.getContext("2d");
    // fish are drawn on their own layer, then laid over the pond at partial opacity
    const layer = document.createElement("canvas");
    const fx = layer.getContext("2d");
    if (!main || !fx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduce = mq.matches;
    let visible = true; // is the hero on screen?
    let running = false; // is the animation loop going?
    let W = 0;
    let H = 0;
    let S = 1;
    let raf = 0;
    let last = 0;
    let acc = 0;
    const world = makeWorld();
    let fish: Fish[] = [];
    let pads: Pad[] = [];

    function render(t: number) {
      if (!main || !fx) return;
      main.clearRect(0, 0, W, H);

      // drifting light on the water
      main.globalCompositeOperation = "lighter";
      for (let k = 0; k < 6; k++) {
        const lx = W * (0.5 + 0.45 * Math.sin(t * 0.0002 * (k + 1) + k * 2));
        const ly = H * (0.5 + 0.4 * Math.cos(t * 0.00017 * (k + 2) + k));
        const lr = 150 + k * 35;
        const lg = main.createRadialGradient(lx, ly, 0, lx, ly, lr);
        lg.addColorStop(0, "rgba(130,210,255,.07)");
        lg.addColorStop(1, "rgba(130,210,255,0)");
        main.fillStyle = lg;
        main.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
      }
      main.globalCompositeOperation = "source-over";

      drawEffects(main, world, S); // ripples and food sit under the fish

      fx.clearRect(0, 0, W, H);
      for (const f of fish) drawFish(fx, f, t, S);
      main.globalAlpha = FISH_ALPHA;
      main.drawImage(layer, 0, 0, W, H);
      main.globalAlpha = 1;

      drawPads(main, pads, t); // pads float on top of the fish
    }

    function size() {
      if (!canvas || !hero || !main || !fx) return;
      const nw = hero.clientWidth;
      const rebuild = fish.length === 0 || nw !== W;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = nw;
      H = hero.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      layer.width = canvas.width;
      layer.height = canvas.height;
      main.setTransform(dpr, 0, 0, dpr, 0, 0);
      fx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (rebuild) {
        S = W < 600 ? 0.62 : 1;
        const n = W < 600 ? 6 : 9;
        fish = Array.from({ length: n }, (_, i) =>
          makeFish(i, rnd(120, W - 120), rnd(120, H - 120), rnd(0, 6.283), S),
        );
        pads = makePads(W, H, S);
      }
      if (reduce) render(0);
    }

    function tick(t: number) {
      if (!running) return;
      acc += Math.max(0, Math.min(t - last, 50)); // ignore long gaps
      last = t;
      while (acc >= STEP_MS) {
        stepFish(fish, world, W, H, S, performance.now());
        acc -= STEP_MS;
      }
      render(t);
      raf = requestAnimationFrame(tick);
    }

    /* the pointer: moving over the pond startles fish, clicking drops food */
    function onMove(e: PointerEvent) {
      const r = hero!.getBoundingClientRect();
      const p = world.pointer;
      p.x = e.clientX - r.left;
      p.y = e.clientY - r.top;
      p.active = true;
      p.lastMove = performance.now();
    }
    function onLeave() {
      world.pointer.active = false;
    }
    function onUp(e: PointerEvent) {
      if (e.pointerType === "touch") world.pointer.active = false;
    }
    function onDown(e: PointerEvent) {
      if ((e.target as Element).closest("a,button")) return; // buttons keep working
      const r = hero!.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      world.pointer.calmUntil = performance.now() + 1200; // fish ignore the cursor briefly so they can eat
      world.ripples.push({ x, y, r: 4, a: 1 });
      for (let i = 0; i < 6; i++)
        world.food.push({ x: x + rnd(-20, 20), y: y + rnd(-14, 14), life: 520 });
      if (reduce) render(0);
    }
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    hero.addEventListener("pointerup", onUp);
    hero.addEventListener("pointerdown", onDown);

    /* start and stop the loop: nothing runs while the hero is off screen,
       the tab is hidden, or the visitor prefers reduced motion */
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }
    function start() {
      if (running || reduce || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      acc = 0;
      raf = requestAnimationFrame(tick);
    }
    function onMotionChange(e: MediaQueryListEvent) {
      reduce = e.matches;
      if (reduce) {
        stop();
        render(performance.now()); // leave one still frame
      } else {
        start();
      }
    }
    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    size();
    const resizeObserver = new ResizeObserver(size);
    resizeObserver.observe(hero);
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    viewObserver.observe(hero);
    mq.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      mq.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      hero.removeEventListener("pointerup", onUp);
      hero.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    />
  );
}