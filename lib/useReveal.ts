import { useEffect, useRef } from "react";

// Scroll reveal, like the .rv effect in the HTML design.
// The element starts hidden (data-reveal="hidden" is written in its markup) and
// switches to "shown" when it scrolls into view, which plays the transition in globals.css.
//  "data-reveal": the whole block rises and fades in.
//  "data-words":  child elements with class "w" rise one after another.
// Visitors who prefer reduced motion see everything straight away.
export function useReveal<T extends HTMLElement>(
  attr: "data-reveal" | "data-words" = "data-reveal",
  delay = 0,
) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (delay) el.style.setProperty("--d", `${delay}s`);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.setAttribute(attr, "shown");
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.setAttribute(attr, "shown");
        io.disconnect();
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [attr, delay]);

  return ref;
}