"use client";

import { useState, type FormEvent } from "react";
import { useReveal } from "@/lib/useReveal";

const EMAIL = "sk.wasef.mostafa.dev@gmail.com";

type Status = "idle" | "sending" | "sent" | "limited" | "error";
const MESSAGES: Record<Status, string> = {
  idle: "",
  sending: "Sending…",
  sent: "Thanks! Your message is on its way.",
  limited: `You have sent a few messages already. Please try again later, or email me at ${EMAIL}.`,
  error: `Something went wrong. You can email me directly at ${EMAIL}.`,
};

const label = "mb-2 block text-sm text-[#9CC9E0]";
const field =
  "min-h-12 w-full border border-[rgba(170,215,240,.28)] bg-[rgba(255,255,255,.05)] px-3.5 py-3 font-mono text-[15px] text-[#F3EBDD]";
const iconLink =
  "grid h-14 w-14 place-items-center rounded-full border border-[#6FA6C4] text-[#F3EBDD] transition-colors duration-200 hover:border-[#FF7A2F] hover:bg-[#FF7A2F] hover:text-c0";
const iconSvg = {
  viewBox: "0 0 24 24",
  width: 24,
  height: 24,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export default function Contact() {
  const leftRef = useReveal<HTMLDivElement>();
  const rightRef = useReveal<HTMLDivElement>("data-reveal", 0.15);
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          website: data.get("website"), // hidden spam trap
        }),
      });
      if (res.status === 429) {
        setStatus("limited");
        return;
      }
      if (!res.ok) throw new Error("failed");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <footer
      id="contact"
      className="bg-[linear-gradient(180deg,var(--c3),var(--c4))] px-5 pb-9 pt-[110px] text-[#F3EBDD] min-[761px]:px-10"
    >
      <div className="mx-auto flex max-w-[1100px] flex-wrap gap-16">
        <div ref={leftRef} data-reveal="hidden" className="flex-[1_1_360px]">
          <h2 className="text-[clamp(40px,6vw,60px)] leading-[1.1]">Get in touch.</h2>
          <p className="mt-[22px] text-base leading-[1.8] text-[#C9E3F1]">
            Have a project, an internship or just want to say hi? Send a message or find me here.
          </p>
          <div className="mt-8 flex gap-4">
            <a href={`mailto:${EMAIL}`} aria-label="Email" title="Email" className={iconLink}>
              <svg {...iconSvg}>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
            </a>
            <a href="#" aria-label="GitHub" title="GitHub" className={iconLink}>
              <svg {...iconSvg}>
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </svg>
            </a>
            <a href="#" aria-label="LinkedIn" title="LinkedIn" className={iconLink}>
              <svg {...iconSvg}>
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect width="4" height="12" x="2" y="9" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </a>
          </div>
        </div>

        <div ref={rightRef} data-reveal="hidden" className="flex-[1_1_360px]">
          <form onSubmit={onSubmit} className="flex flex-col gap-5">
            <div>
              <label htmlFor="n" className={label}>Name</label>
              <input id="n" name="name" required placeholder="Your name" className={field} />
            </div>
            <div>
              <label htmlFor="e" className={label}>Email</label>
              <input id="e" name="email" type="email" required placeholder="you@example.com" className={field} />
            </div>
            <div>
              <label htmlFor="m" className={label}>Message</label>
              <textarea id="m" name="message" rows={5} required placeholder="Tell me about your idea" className={`${field} resize-y`} />
            </div>
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute left-[-9999px] h-0 w-0 opacity-0"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="min-h-12 cursor-pointer self-start border-0 bg-[#FF7A2F] px-8 font-mono text-[13px] font-bold uppercase tracking-[.12em] text-c0 disabled:cursor-wait disabled:opacity-60"
            >
              Send message
            </button>
            <div role="status" className="min-h-[22px] text-sm text-[#9CC9E0]">{MESSAGES[status]}</div>
          </form>
        </div>
      </div>

      <div className="mx-auto mt-[90px] max-w-[1100px] border-t border-[rgba(170,215,240,.18)] pt-6 text-center text-[13px] text-[#9CC9E0]">
        Made with love
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" style={{ display: "inline", verticalAlign: "-2px", margin: "0 4px" }}>
          <path fill="#FF7A2F" d="M12 21s-7-4.6-9.5-9C.8 8.7 2.4 5 6 5c2.1 0 3.6 1.1 6 3.5C14.4 6.1 15.9 5 18 5c3.6 0 5.2 3.7 3.5 7-2.5 4.4-9.5 9-9.5 9z" />
        </svg>
        by Raze · © 2026 Sk Wasef Mostafa
      </div>
    </footer>
  );
}