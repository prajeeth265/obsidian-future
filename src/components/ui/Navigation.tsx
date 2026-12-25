"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";

interface NavigationProps {
  activeSceneCode: string;
  activeSceneLabel: string;
  onNavigate: (targetId: string) => void;
  onOpenModal: () => void;
}

const NAV_ITEMS = [
  { id: "hero", code: "00", label: "ORIGIN" },
  { id: "scene-01", code: "01", label: "AWAKENING" },
  { id: "scene-02", code: "02", label: "DECONSTRUCTION" },
  { id: "scene-03", code: "03", label: "RECONSTRUCTION" },
  { id: "scene-04", code: "04", label: "DIMENSION SHIFT" },
  { id: "scene-05", code: "05", label: "FINAL FORM" },
  { id: "innovations", code: "06", label: "INNOVATIONS" },
  { id: "manifesto", code: "07", label: "MANIFESTO" },
];

export function Navigation({
  activeSceneCode,
  activeSceneLabel,
  onNavigate,
  onOpenModal,
}: NavigationProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSelect = (id: string) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-gradient-to-b from-[#050507]/90 via-[#050507]/50 to-transparent px-6 py-5 backdrop-blur-[2px] md:px-10 md:py-6">
        {/* Left Brand Mark */}
        <button
          onClick={() => handleSelect("hero")}
          data-cursor="HOME"
          className="group flex items-center gap-3 text-left"
          aria-label="Scroll to top of OBSIDIAN"
        >
          <span className="h-2 w-2 rounded-full bg-[#4B8BFF] shadow-[0_0_12px_rgba(75,139,255,0.85)] transition-transform duration-300 group-hover:scale-125" />
          <span className="font-display text-sm font-semibold tracking-[0.34em] text-[#E6E9EF] md:text-[15px]">
            OBSIDIAN
          </span>
        </button>

        {/* Center Live Scene Telemetry (Desktop) */}
        <div className="hidden items-center gap-3 font-mono text-[10px] tracking-[0.26em] text-[#8A919E] md:flex">
          <span className="text-[#6CA4FF]">{activeSceneCode}</span>
          <span className="h-px w-6 bg-white/20" />
          <span>{activeSceneLabel}</span>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          <button
            onClick={onOpenModal}
            data-cursor="SPECS"
            className="hidden items-center gap-1.5 border border-white/15 px-4 py-2 font-mono text-[10px] tracking-[0.24em] text-[#E6E9EF] uppercase transition-colors duration-300 hover:border-[#4B8BFF]/70 hover:bg-[#4B8BFF]/10 sm:inline-flex"
          >
            <span>INDEX</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            data-cursor={menuOpen ? "CLOSE" : "MENU"}
            className="flex h-10 w-10 items-center justify-center border border-white/15 bg-[#050507]/60 text-[#E6E9EF] backdrop-blur-md transition-colors duration-300 hover:border-[#4B8BFF]/70"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Full-screen Interactive Navigation Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            key="obsidian-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[60] flex flex-col justify-between bg-[#050507]/96 px-6 py-8 backdrop-blur-2xl md:px-14 md:py-10"
            aria-label="Primary navigation"
          >
            {/* Overlay header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-[#4B8BFF]" />
                <span className="font-display text-sm font-semibold tracking-[0.34em] text-[#E6E9EF]">
                  OBSIDIAN
                </span>
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                data-cursor="CLOSE"
                className="flex h-10 w-10 items-center justify-center border border-white/15 text-[#E6E9EF] transition-colors hover:border-[#4B8BFF]"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Chapter list */}
            <ul className="my-auto grid gap-2 py-8 md:grid-cols-2 md:gap-x-16 md:gap-y-4">
              {NAV_ITEMS.map((item, idx) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.04 * idx,
                    duration: 0.45,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <button
                    onClick={() => handleSelect(item.id)}
                    data-cursor="GO"
                    className="group flex w-full items-baseline justify-between border-b border-white/8 py-3 text-left transition-colors hover:border-[#4B8BFF]/60"
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="font-mono text-xs tracking-[0.2em] text-[#6CA4FF]">
                        {item.code}
                      </span>
                      <span className="font-display text-2xl font-medium tracking-[0.06em] text-[#E6E9EF] transition-transform duration-300 group-hover:translate-x-2 md:text-4xl">
                        {item.label}
                      </span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-[#505663] transition-colors group-hover:text-[#6CA4FF]" />
                  </button>
                </motion.li>
              ))}
            </ul>

            {/* Overlay footer */}
            <div className="flex flex-col justify-between gap-4 border-t border-white/10 pt-5 font-mono text-[10px] tracking-[0.24em] text-[#8A919E] uppercase sm:flex-row sm:items-center">
              <span>THE FUTURE IS NOT FLAT.</span>
              <span>CREATED BY PRAJEETH RAMANNA</span>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
