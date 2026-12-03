"use client";

import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import Meadow from "@/components/Meadow";
import { useReveal } from "@/lib/useReveal";

const LEVELS = [
  { depth: "0 m", text: "On the surface: fast, clean web apps in React and Next.js." },
  { depth: "10 m", text: "Below that: APIs, databases and background jobs that keep them running." },
  { depth: "30 m", text: "Deep down: authentication, integrations and the details that keep everything dependable." },
];

function Words({ text }: { text: string }) {
  const ref = useReveal<HTMLHeadingElement>("data-words");
  return (
    <h2 ref={ref} data-words="hidden" className="text-[clamp(34px,5vw,52px)] leading-[1.12]">
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          <span className="w" style={{ "--i": i } as CSSProperties}>
            {word}
          </span>{" "}
        </Fragment>
      ))}
    </h2>
  );
}

export default function About() {
  const deepRef = useRef<HTMLDivElement>(null);
  const introRef = useReveal<HTMLParagraphElement>("data-reveal", 0.15);
  const winsRef = useReveal<HTMLDivElement>("data-reveal");

  // the glowing depth line fills as you scroll past the three levels
  useEffect(() => {
    const deep = deepRef.current;
    if (!deep) return;
    const rows = deep.querySelectorAll<HTMLElement>("[data-row]");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const update = () => {
      raf = 0;
      const r = deep.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = (vh * 0.85 - r.top) / (r.height + vh * 0.25);
      const dp = reduce ? 1 : Math.max(0, Math.min(1, raw));
      deep.style.setProperty("--dp", dp.toFixed(3));
      rows.forEach((row, i) => {
        row.dataset.on = String(dp > i / 3 + 0.02);
      });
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
    <section
      id="about"
      className="about-bg relative overflow-hidden px-6 pb-[150px] pt-[130px]"
    >
      <Meadow />

      <div className="relative z-10 mx-auto max-w-[620px] text-center">
        <Words text="Hi, I’m Wasef. Friends call me Raze." />

        <p
          ref={introRef}
          data-reveal="hidden"
          className="mt-[26px] text-[17px] leading-[1.8] text-ink2"
        >
          I’m a Computer Science student and software developer who loves
          turning ideas into things people actually use and adding small
          details that make them smile.
        </p>

        <div ref={deepRef} className="deep relative mt-10 pl-[26px] text-left">
          {LEVELS.map((level) => (
            <div
              key={level.depth}
              data-row
              className="flex gap-5 border-t border-[rgba(255,255,255,.22)] py-4 text-ink2 opacity-25 transition-opacity duration-[600ms] data-[on=true]:opacity-100 motion-reduce:transition-none"
            >
              <b className="w-[52px] shrink-0 grow-0 text-ink">{level.depth}</b>
              <span>{level.text}</span>
            </div>
          ))}
        </div>

        <div
          ref={winsRef}
          data-reveal="hidden"
          className="mt-[26px] text-[13px] text-ink2"
        >
          Hackathon finalist · 2nd place Return Zero · 3rd place Predict-O-Code
        </div>
      </div>
    </section>
  );
}