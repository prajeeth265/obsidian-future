"use client";

import { useEffect, useRef, useState } from "react";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    const isFine = window.matchMedia("(pointer: fine)").matches;
    if (!isFine) return;

    setEnabled(true);
    document.body.classList.add("has-custom-cursor");

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest("[data-cursor], a, button");
      if (interactive) {
        const label = interactive.getAttribute("data-cursor");
        setHoverLabel(label || "VIEW");
      } else {
        setHoverLabel(null);
      }
    };

    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);

    const animate = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointerup", handleUp);
    rafId = requestAnimationFrame(animate);

    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  const isHovering = hoverLabel !== null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90]" aria-hidden="true">
      {/* Inner precision dot */}
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#E6E9EF] transition-transform duration-150 ${
          isHovering ? "scale-0" : "scale-100"
        }`}
      />
      {/* Outer magnetic follower ring */}
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,border-color,background-color] duration-200 ease-out ${
          isHovering
            ? "h-16 w-16 border-[#4B8BFF]/70 bg-[#4B8BFF]/10 backdrop-blur-[2px]"
            : "h-8 w-8 border-white/30 bg-transparent"
        } ${isPressed ? "scale-90" : "scale-100"}`}
      >
        {isHovering && (
          <span className="font-mono text-[8px] tracking-[0.2em] text-[#E6E9EF]">
            {hoverLabel}
          </span>
        )}
      </div>
    </div>
  );
}
