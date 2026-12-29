"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Wraps a section and fades it up into place the first time it enters the
 * viewport. It triggers as soon as the section's top edge appears, however tall
 * the section is, and it never hides again, so scrolling never shows a blank area.
 */
export default function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      // The huge top margin also counts sections already passed, so a fast jump
      // (End key, anchor link) cannot leave one hidden above the screen.
      { threshold: 0, rootMargin: "100000px 0px 0px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`zt-reveal-wrap ${visible ? "zt-reveal-visible" : "zt-reveal-hidden"} ${className}`}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
    >
      {children}

      <style>{`
        .zt-reveal-wrap {
          overflow: clip;
          transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.6s cubic-bezier(0.16, 1, 0.3, 1),
            filter 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .zt-reveal-hidden {
          opacity: 0;
          filter: blur(5px);
          transform: scale(0.97) translateY(24px);
        }
        .zt-reveal-visible {
          opacity: 1;
          filter: none;
          transform: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .zt-reveal-wrap {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}
