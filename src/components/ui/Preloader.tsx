"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sceneState } from "@/lib/sceneState";

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let rafId = 0;
    let current = 0;
    let fontsReady = false;
    let dismissed = false;
    const startTime = performance.now();

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          fontsReady = true;
        })
        .catch(() => {
          fontsReady = true;
        });
    } else {
      fontsReady = true;
    }

    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      setProgress(100);
      setTimeout(() => {
        setVisible(false);
        onComplete();
      }, 360);
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      // Real readiness milestones: DOM (30) + Fonts (30) + WebGL First Frame (40)
      const domScore = document.readyState === "complete" ? 30 : 18;
      const fontScore = fontsReady ? 30 : 8;
      const webglScore = sceneState.sceneReady ? 40 : Math.min(28, elapsed / 75);

      // Safety override prevents blocking forever if WebGL fails/slows
      const target =
        elapsed > 3200
          ? 100
          : Math.min(100, domScore + fontScore + webglScore);

      current += (target - current) * 0.14;
      if (target === 100 && current > 98.5) {
        current = 100;
      }

      setProgress(Math.round(current));

      if (current >= 100 || elapsed > 3800) {
        dismiss();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="obsidian-preloader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            clipPath: "inset(0% 0% 100% 0%)",
            transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#050507] px-6 py-8 md:px-12 md:py-10"
          role="status"
          aria-live="polite"
          aria-label="Loading OBSIDIAN experience"
        >
          {/* Top hairline meta */}
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.28em] text-[#8A919E] uppercase">
            <span>INITIALIZING ENVIRONMENT</span>
            <span>WEBGL / 3D</span>
          </div>

          {/* Center Wordmark */}
          <div className="flex flex-col items-center justify-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-4xl font-semibold tracking-[0.42em] text-[#E6E9EF] md:text-6xl pl-[0.42em]"
            >
              OBSIDIAN
            </motion.div>

            {/* Minimal hairline progress bar */}
            <div className="mt-10 h-px w-56 overflow-hidden bg-white/12 md:w-72">
              <motion.div
                className="h-full bg-gradient-to-r from-[#8DA2C4] via-[#E6E9EF] to-[#4B8BFF]"
                style={{ width: `${progress}%` }}
                transition={{ ease: "linear", duration: 0.12 }}
              />
            </div>

            <div className="mt-4 font-mono text-[11px] tracking-[0.3em] text-[#8A919E] tabular-nums">
              {String(progress).padStart(3, "0")}%
            </div>
          </div>

          {/* Bottom creator mark */}
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.24em] text-[#505663] uppercase">
            <span>THE FUTURE IS NOT FLAT</span>
            <span>PRAJEETH RAMANNA</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
