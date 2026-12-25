"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Layers, RotateCcw, Sparkles, X } from "lucide-react";

interface ExperienceModalProps {
  open: boolean;
  onClose: () => void;
  onReplay: () => void;
}

const ARCH_SPECS = [
  { label: "ENGINE", value: "Three.js r174 + React Three Fiber v9" },
  { label: "CHOREOGRAPHY", value: "GSAP ScrollTrigger + Lenis Smooth" },
  { label: "GEOMETRY", value: "8 Articulated Octants · 12 Radial Fins · 3 Gimbals" },
  { label: "LIGHTING", value: "Procedural Studio Lightformers · ACES Filmic" },
  { label: "MATERIALS", value: "Procedural Brushed Titanium PBR + Obsidian Glass" },
  { label: "AUTHOR", value: "Prajeeth Ramanna (© 2026)" },
];

export function ExperienceModal({
  open,
  onClose,
  onReplay,
}: ExperienceModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="experience-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#050507]/85 p-4 backdrop-blur-xl md:p-8"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="OBSIDIAN Architecture Index"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl border border-white/14 bg-[#08090E] p-7 md:p-10"
          >
            <div className="flex items-start justify-between border-b border-white/10 pb-5">
              <div>
                <p className="font-mono text-[10px] tracking-[0.28em] text-[#6CA4FF] uppercase">
                  TECHNICAL DOSSIER / 2026
                </p>
                <h2 className="mt-2 font-display text-2xl font-medium tracking-[0.04em] text-[#E6E9EF] md:text-3xl">
                  OBSIDIAN ARCHITECTURE
                </h2>
              </div>
              <button
                onClick={onClose}
                data-cursor="CLOSE"
                className="flex h-9 w-9 items-center justify-center border border-white/15 text-[#E6E9EF] transition-colors hover:border-[#4B8BFF]"
                aria-label="Close technical dossier"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {ARCH_SPECS.map((spec) => (
                <div
                  key={spec.label}
                  className="border-b border-white/8 pb-3"
                >
                  <p className="font-mono text-[9px] tracking-[0.26em] text-[#8A919E] uppercase">
                    {spec.label}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#E6E9EF] md:text-[13px]">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
              <button
                onClick={() => {
                  onClose();
                  onReplay();
                }}
                data-cursor="REPLAY"
                className="inline-flex items-center gap-2 border border-[#4B8BFF]/70 bg-[#4B8BFF]/15 px-5 py-2.5 font-mono text-[10px] tracking-[0.24em] text-[#E6E9EF] uppercase transition-colors hover:bg-[#4B8BFF]/28"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                REPLAY SEQUENCE
              </button>
              <a
                href="#innovations"
                onClick={onClose}
                data-cursor="EXPLORE"
                className="inline-flex items-center gap-2 border border-white/15 px-5 py-2.5 font-mono text-[10px] tracking-[0.24em] text-[#C8CFDC] uppercase transition-colors hover:border-white/40 hover:text-white"
              >
                <Layers className="h-3.5 w-3.5" />
                INNOVATIONS
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <span className="ml-auto hidden items-center gap-1.5 font-mono text-[9px] tracking-[0.2em] text-[#6CA4FF] sm:inline-flex">
                <Sparkles className="h-3 w-3" />
                REAL-TIME WEBGL
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
