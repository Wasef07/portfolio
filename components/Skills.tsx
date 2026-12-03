"use client";

import type { CSSProperties } from "react";
import { useReveal } from "@/lib/useReveal";

const BANDS = [
  { title: "Frontend", note: "What people see and touch", items: ["React", "Next.js", "Tailwind CSS", "HTML and CSS"] },
  { title: "Backend", note: "What runs it underneath", items: ["Node.js", "Express", "REST APIs"] },
  { title: "Databases", note: "Where the data lives", items: ["PostgreSQL", "MySQL", "MongoDB"] },
  { title: "Languages", note: "What it is all written in", items: ["Python", "Java", "JavaScript", "TypeScript"] },
  { title: "Tools", note: "What I build and ship with", items: ["Git", "Postman", "Vercel"] },
];

// uneven, pebble-like shapes: every chip gets one of three outlines
const PEBBLES = [
  "58% 42% 52% 48% / 60% 50% 50% 40%",
  "44% 56% 46% 54% / 50% 58% 42% 50%",
  "52% 48% 60% 40% / 46% 52% 48% 54%",
];
const pebble = (i: number) => PEBBLES[i % 3 === 2 ? 2 : i % 2 === 1 ? 1 : 0];

function Band({ index, title, note, items }: { index: number; title: string; note: string; items: string[] }) {
  const ref = useReveal<HTMLDivElement>("data-reveal", index * 0.08);
  return (
    <div
      ref={ref}
      data-reveal="hidden"
      className="grid grid-cols-1 items-center gap-x-10 gap-y-5 border-t border-line px-5 py-[22px] first:border-t-0 min-[761px]:grid-cols-[minmax(200px,280px)_1fr] min-[761px]:px-8 min-[761px]:py-7"
      style={
        {
          "--i": index,
          background:
            "linear-gradient(90deg, rgba(130,200,240,calc(.11 - var(--i)*.022)), rgba(0,10,22,calc(var(--i)*.07)) 75%)",
        } as CSSProperties
      }
    >
      <div>
        <h3 className="text-[26px]">{title}</h3>
        <p className="mt-1 text-[13px] text-ink2">{note}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        {items.map((item, i) => (
          <span
            key={item}
            className="inline-flex min-h-[46px] items-center border border-[rgba(170,215,240,.4)] bg-[rgba(255,255,255,.07)] px-5 py-2.5 text-sm"
            style={{ borderRadius: pebble(i) }}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Skills() {
  const titleRef = useReveal<HTMLHeadingElement>();
  const leadRef = useReveal<HTMLParagraphElement>();

  return (
    <section
      id="skills"
      className="bg-[linear-gradient(180deg,var(--c2),var(--c3))] px-5 py-[100px] min-[761px]:px-10"
    >
      <div className="mx-auto max-w-[1240px]">
        <h2 ref={titleRef} data-reveal="hidden" className="text-[clamp(34px,5vw,52px)] leading-[1.1]">
          What I work with
        </h2>
        <p ref={leadRef} data-reveal="hidden" className="mt-[14px] max-w-[520px] text-ink2">
          My stack, from what people touch at the surface to the ground everything rests on.
        </p>
        <div className="mt-10 border border-line">
          {BANDS.map((b, i) => (
            <Band key={b.title} index={i} {...b} />
          ))}
        </div>
      </div>
    </section>
  );
}