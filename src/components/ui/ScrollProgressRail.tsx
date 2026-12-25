"use client";

import { SCENES } from "@/lib/sceneState";

interface ScrollProgressRailProps {
  pageProgress: number;
  activeScene: number;
  onNavigate: (id: string) => void;
}

export function ScrollProgressRail({
  pageProgress,
  activeScene,
  onNavigate,
}: ScrollProgressRailProps) {
  return (
    <aside
      className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-5 lg:flex"
      aria-label="Scene scroll progress"
    >
      <div className="flex flex-col items-end gap-3">
        {SCENES.map((scene, index) => {
          const isActive = activeScene === index;
          return (
            <button
              key={scene.id}
              onClick={() => onNavigate(scene.id)}
              data-cursor={scene.code}
              className="group flex items-center gap-2.5 text-right"
              aria-label={`Jump to ${scene.label}`}
            >
              <span
                className={`font-mono text-[9px] tracking-[0.24em] transition-opacity duration-300 ${
                  isActive
                    ? "text-[#E6E9EF] opacity-100"
                    : "text-[#8A919E] opacity-0 group-hover:opacity-100"
                }`}
              >
                {scene.code}
              </span>
              <span
                className={`h-px transition-all duration-300 ${
                  isActive
                    ? "w-7 bg-[#4B8BFF] shadow-[0_0_8px_rgba(75,139,255,0.9)]"
                    : "w-3 bg-white/25 group-hover:w-5 group-hover:bg-white/60"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Overall vertical progress hairline */}
      <div className="relative h-24 w-px bg-white/10">
        <div
          className="absolute inset-x-0 top-0 bg-gradient-to-b from-[#4B8BFF] to-[#E6E9EF]"
          style={{ height: `${Math.round(pageProgress * 100)}%` }}
        />
      </div>

      <span className="font-mono text-[9px] tracking-[0.22em] text-[#8A919E] tabular-nums">
        {String(Math.round(pageProgress * 100)).padStart(3, "0")}%
      </span>
    </aside>
  );
}
