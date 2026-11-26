"use client";

import { useEffect, useRef, useState } from "react";

export type RevealVariant = "up" | "scale" | "left" | "right";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: RevealVariant;
}

/**
 * Scroll-reveal GPU-only (opacity + transform) dengan beberapa varian arah.
 * Berjalan 1x saat masuk viewport sehingga scroll tetap mulus 60fps di HP.
 */
export default function Reveal({
  children,
  className = "",
  delayMs = 0,
  variant = "up",
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -28px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-block reveal-${variant} ${
        visible ? "is-visible" : ""
      } ${className}`}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}

/**
 * Garis tipis progres baca di puncak layar (GPU scaleX, super ringan).
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const max =
          document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, Math.max(0, scrollTop / max)) : 0);
        raf = 0;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2.5px]"
      style={{ backgroundColor: "transparent" }}
      aria-hidden="true"
    >
      <div
        className="h-full origin-left transition-transform duration-100 ease-out"
        style={{
          backgroundColor: "var(--gold)",
          transform: `scaleX(${progress})`,
        }}
      />
    </div>
  );
}
