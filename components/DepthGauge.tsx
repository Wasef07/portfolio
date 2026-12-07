"use client";

import { useEffect, useRef, type CSSProperties } from "react";

// bubbles rise from the mouthpiece; --bx is how far each one drifts sideways
const BUBBLES = [
  { bx: "8px", delay: "0s" },
  { bx: "16px", delay: ".7s" },
  { bx: "5px", delay: "1.4s" },
  { bx: "13px", delay: "2s" },
];

export default function DepthGauge() {
  const gaugeRef = useRef<HTMLDivElement>(null);
  const depthRef = useRef<HTMLElement>(null);

  // the depth number follows how far down the page you are (0 m at the top, 30 m at the bottom)
  // and the diver only appears once you have scrolled past the hero
  useEffect(() => {
    const gauge = gaugeRef.current;
    const label = depthRef.current;
    if (!gauge || !label) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      label.textContent = `${Math.round(progress * 30)} m`;
      gauge.dataset.show = String(window.scrollY > window.innerHeight * 0.6);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={gaugeRef}
      aria-hidden="true"
      className="pointer-events-none fixed right-[max(8px,env(safe-area-inset-right,0px))] top-1/2 z-[15] flex -translate-y-1/2 flex-col items-center gap-1.5 text-xs font-bold opacity-0 transition-opacity duration-[350ms] data-[show=true]:opacity-100 max-[900px]:bottom-[max(16px,env(safe-area-inset-bottom,0px))] max-[900px]:right-4 max-[900px]:top-auto max-[900px]:translate-y-0 max-[900px]:flex-row max-[900px]:gap-2 max-[900px]:border max-[900px]:border-line max-[900px]:bg-navbg max-[900px]:py-[5px] max-[900px]:pl-1.5 max-[900px]:pr-3 max-[900px]:backdrop-blur-md"
    >
      <style>{`@keyframes bubble-rise{0%{opacity:0;transform:translate(0,0) scale(.5)}15%{opacity:.9}100%{opacity:0;transform:translate(var(--bx,8px),-74px) scale(1.2)}}`}</style>

      <div className="relative size-[46px] max-[900px]:size-8">
        <svg viewBox="0 0 48 48" overflow="visible" className="block h-full w-full">
          <path d="M27 38q9 3 10 9" stroke="#9CC9E0" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <circle cx="24" cy="26" r="17" fill="#1B3F57" stroke="#0B2A3D" strokeWidth="1" />
          <rect x="8.5" y="16.5" width="31" height="16" rx="7.5" fill="#BFE6FF" stroke="#FF7A2F" strokeWidth="2.6" />
          <path d="M24 18.5v10.5" stroke="#FF7A2F" strokeWidth="2" />
          <circle cx="16.5" cy="25" r="2.4" fill="#0A0C10" />
          <circle cx="31.5" cy="25" r="2.4" fill="#0A0C10" />
          <circle cx="15.6" cy="24.1" r=".8" fill="#fff" />
          <circle cx="30.6" cy="24.1" r=".8" fill="#fff" />
          <path d="M12 20.5l5-1.8M27 20.5l5-1.8" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity=".7" />
          <circle cx="24" cy="38" r="3.5" fill="#FF7A2F" stroke="#0B2A3D" strokeWidth="1" />
          <circle cx="24" cy="38" r="1.2" fill="#0B2A3D" />
        </svg>
        {BUBBLES.map((b, i) => (
          <i
            key={i}
            className="absolute left-[62%] top-[80%] -m-[2.5px] size-[5px] animate-[bubble-rise_2.6s_ease-in_infinite] rounded-full border border-[#BFE6FF] opacity-0 motion-reduce:animate-none"
            style={{ "--bx": b.bx, animationDelay: b.delay } as CSSProperties}
          />
        ))}
      </div>

      <b ref={depthRef}>0 m</b>
    </div>
  );
}