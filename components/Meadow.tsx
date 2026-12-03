"use client";

import { useEffect, useRef } from "react";
import { clamp } from "@/lib/koi/fish";
import { buildMeadow, drawMeadow, type MeadowData } from "@/lib/koi/meadow";

export default function Meadow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const sec = canvas?.parentElement; // the About section
    const ctx = canvas?.getContext("2d");
    if (!canvas || !sec || !ctx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduce = mq.matches;
    let visible = false;
    let running = false;
    let raf = 0;
    let W = 0;
    let H = 0;
    let data: MeadowData | null = null;

    // how far into view the section has scrolled (0 to 1); the grass grows with it
    const progress = () => {
      if (reduce) return 1;
      const r = sec.getBoundingClientRect();
      return clamp((window.innerHeight - r.top) / (window.innerHeight * 0.9), 0, 1);
    };
    const draw = (t: number) => {
      if (data) drawMeadow(ctx, data, t, progress());
    };
    const size = () => {
      const w = sec.clientWidth;
      const h = sec.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = w;
      H = h;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      data = buildMeadow(w, h);
      if (reduce || !visible) draw(0);
    };
    const tick = (t: number) => {
      if (!running) return;
      draw(t);
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const start = () => {
      if (running || reduce || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };
    const onMotionChange = (e: MediaQueryListEvent) => {
      reduce = e.matches;
      stop();
      if (reduce) draw(0);
      else start();
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    size();
    const resizeObserver = new ResizeObserver(size);
    resizeObserver.observe(sec);
    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { rootMargin: "120px" },
    );
    viewObserver.observe(sec);
    mq.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      mq.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="meadow" />;
}