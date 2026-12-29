"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

// Structure referenced from gcoman.com's own "Back to top" button — fixed
// bottom-right, fades/slides in past a scroll threshold, stacked directly
// above the WhatsApp button rather than overlapping it. On phones it shows only
// while scrolling up, so it does not cover text while reading.
export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [scrollingUp, setScrollingUp] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    function handleScroll() {
      const y = window.scrollY;
      setVisible(y > 400);
      // Ignore tiny movements so the button does not flicker.
      if (Math.abs(y - lastY) > 8) {
        setScrollingUp(y < lastY);
        lastY = y;
      }
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      className={`fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-5 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-[#f96706] text-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.2)] transition-[translate,scale,opacity,background-color] duration-300 hover:scale-110 hover:bg-[#c9580d] max-sm:[html[data-zt-cookie]_&]:bottom-[calc(11rem+env(safe-area-inset-bottom))] sm:bottom-24 sm:right-6 sm:h-14 sm:w-14 ${
        visible
          ? `translate-y-0 opacity-100 ${scrollingUp ? "" : "max-sm:pointer-events-none max-sm:translate-y-4 max-sm:opacity-0"}`
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <ArrowUp className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
    </button>
  );
}
