"use client";

/*
  Count-up number (adapted from the 21st.dev "About Us Impact Stats" block by shadcnspace).
  Changes for aldy.ae: no motion springs (plain requestAnimationFrame, tiny JS), the final value is in the
  server HTML (Google / no-JS / reduced motion see the real number), and it only counts up when the number
  is still below the fold on load. Screen readers always get the final value.
*/

import { useEffect, useRef, useState } from "react";

export function AnimatedCounter({ value, decimals = 0, duration = 1800 }: { value: number; decimals?: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen – keep the real number
    setShown(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (t: number) => {
          const p = Math.min(1, (t - start) / duration);
          setShown(value * (1 - Math.pow(1 - p, 3))); // ease-out
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return (
    <>
      <span ref={ref} aria-hidden className="tabular-nums">
        {shown.toFixed(decimals)}
      </span>
      <span className="sr-only">{value.toFixed(decimals)}</span>
    </>
  );
}

export default AnimatedCounter;
