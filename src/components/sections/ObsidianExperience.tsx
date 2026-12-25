"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Compass,
  Cpu,
  Layers,
  RotateCcw,
} from "lucide-react";
import { Preloader } from "@/components/ui/Preloader";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Navigation } from "@/components/ui/Navigation";
import { ScrollProgressRail } from "@/components/ui/ScrollProgressRail";
import { ExperienceModal } from "@/components/ui/ExperienceModal";
import { SCENES, sceneState } from "@/lib/sceneState";

// Dynamically load WebGL Canvas strictly on the client to avoid SSR errors
const ObsidianCanvas = dynamic(
  () =>
    import("@/components/scene/ObsidianCanvas").then(
      (mod) => mod.ObsidianCanvas
    ),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger);

export function ObsidianExperience() {
  const storyContainerRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [activeScene, setActiveScene] = useState(0);
  const [pageProgress, setPageProgress] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  const handleNavigate = useCallback((targetId: string) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.45 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleReplay = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.6 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    sceneState.reducedMotion = prefersReduced;

    // Initialize Lenis smooth scroll
    const lenis = new Lenis({
      duration: prefersReduced ? 0.4 : 1.18,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      smoothWheel: !prefersReduced,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", (e: { velocity: number }) => {
      sceneState.velocity = e.velocity || 0;
      ScrollTrigger.update();
    });

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Track overall document scroll progress for the right-edge progress rail
    const pageTrigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        sceneState.pageProgress = self.progress;
        setPageProgress(self.progress);
      },
    });

    // Core bidirectional GSAP ScrollTrigger controlling the 3D WebGL sequence
    let lastScene = -1;
    const storyTrigger = ScrollTrigger.create({
      trigger: storyContainerRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.75,
      onUpdate: (self) => {
        const p = self.progress;
        sceneState.progress = p;

        let idx = 0;
        for (let i = 0; i < SCENES.length; i++) {
          if (p >= SCENES[i].range[0]) idx = i;
        }
        sceneState.activeScene = idx;
        if (idx !== lastScene) {
          lastScene = idx;
          setActiveScene(idx);
        }
      },
    });

    // Masked editorial reveals for story copy blocks
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 42, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 84%",
              end: "top 48%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const shift = Number(el.getAttribute("data-parallax") || "40");
        gsap.fromTo(
          el,
          { y: shift },
          {
            y: -shift,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
    }, storyContainerRef);

    return () => {
      ctx.revert();
      storyTrigger.kill();
      pageTrigger.kill();
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const currentScene = SCENES[activeScene] ?? SCENES[0];

  return (
    <div className="relative min-h-screen w-full bg-[#050507] text-[#E6E9EF]">
      {/* Cinematic Loading Experience */}
      <Preloader onComplete={() => setLoaded(true)} />

      {/* Custom Magnetic Cursor (Desktop) */}
      <CustomCursor />

      {/* Persistent Interactive 3D WebGL Canvas */}
      <ObsidianCanvas />

      {/* Minimal Architectural Header + Fullscreen Menu */}
      <Navigation
        activeSceneCode={currentScene.code}
        activeSceneLabel={currentScene.label}
        onNavigate={handleNavigate}
        onOpenModal={() => setModalOpen(true)}
      />

      {/* Right-Edge Vertical Progress Rail */}
      <ScrollProgressRail
        pageProgress={pageProgress}
        activeScene={activeScene}
        onNavigate={handleNavigate}
      />

      {/* Main Scrollable Storytelling Experience */}
      <main className="relative z-10">
        {/* Scroll-driven 3D Narrative Wrapper (Hero + Scenes 01–05) */}
        <div ref={storyContainerRef} className="relative">
          {/* ==================== HERO — ORIGIN ==================== */}
          <section
            id="hero"
            className="relative flex min-h-screen flex-col justify-between px-6 pb-12 pt-28 md:px-14 md:pb-14 md:pt-32"
          >
            {/* Top subtle index label */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={loaded ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#8A919E] uppercase"
            >
              <span className="h-px w-8 bg-[#4B8BFF]" />
              <span>00 / INTERACTIVE ARCHITECTURE</span>
            </motion.div>

            {/* Monumental asymmetric hero typography */}
            <div className="my-auto max-w-4xl">
              <div className="overflow-hidden">
                <motion.h1
                  initial={{ y: "105%" }}
                  animate={loaded ? { y: "0%" } : {}}
                  transition={{
                    duration: 0.95,
                    delay: 0.15,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="font-display text-[clamp(3.2rem,9.4vw,8.6rem)] font-semibold leading-[0.9] tracking-[-0.04em] text-[#FFFFFF]"
                >
                  THE FUTURE
                </motion.h1>
              </div>
              <div className="overflow-hidden">
                <motion.p
                  initial={{ y: "105%" }}
                  animate={loaded ? { y: "0%" } : {}}
                  transition={{
                    duration: 0.95,
                    delay: 0.25,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="font-display text-[clamp(3.2rem,9.4vw,8.6rem)] font-semibold leading-[0.9] tracking-[-0.04em] text-[#A2AAB9]"
                >
                  IS NOT FLAT.
                </motion.p>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={loaded ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.75, delay: 0.42 }}
                className="mt-8 max-w-md text-sm leading-relaxed tracking-[0.02em] text-[#B4BBC9] md:text-base"
              >
                Beyond dimensions. Beyond expectations. Beyond ordinary.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={loaded ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.75, delay: 0.56 }}
                className="mt-10 flex flex-wrap items-center gap-5"
              >
                <MagneticButton
                  onClick={() => handleNavigate("scene-01")}
                  cursorLabel="SCROLL"
                  className="group inline-flex items-center gap-3 border border-white/25 bg-[#050507]/55 px-7 py-4 font-mono text-[11px] tracking-[0.26em] text-[#FFFFFF] uppercase backdrop-blur-md transition-colors duration-300 hover:border-[#4B8BFF] hover:bg-[#4B8BFF]/15"
                >
                  <span>EXPLORE THE EXPERIENCE</span>
                  <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
                </MagneticButton>
              </motion.div>
            </div>

            {/* Bottom hero metadata */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={loaded ? { opacity: 1 } : {}}
              transition={{ duration: 0.8, delay: 0.75 }}
              className="flex flex-col justify-between gap-3 border-t border-white/10 pt-5 font-mono text-[10px] tracking-[0.24em] text-[#8A919E] uppercase sm:flex-row sm:items-center"
            >
              <span>SCROLL TO INITIATE SEQUENCE</span>
              <span>DESIGNED BY PRAJEETH RAMANNA</span>
            </motion.div>
          </section>

          {/* ==================== SCENE 01 — AWAKENING ==================== */}
          <section
            id="scene-01"
            className="relative flex min-h-[115vh] items-center px-6 py-24 md:px-14"
          >
            <div data-reveal className="max-w-lg">
              <div className="mb-5 flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#6CA4FF] uppercase">
                <span>SCENE 01</span>
                <span className="h-px w-10 bg-[#4B8BFF]/60" />
                <span>AWAKENING</span>
              </div>
              <h2 className="font-display text-[clamp(2.4rem,5.4vw,4.8rem)] font-medium leading-[0.98] tracking-[-0.03em] text-[#FFFFFF]">
                Precision awakens from silence.
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-[#A6AEBD] md:text-base">
                As perspective collapses inward, surface reflections ignite across
                machined titanium planes. Every angle is calibrated to capture
                depth rather than decoration.
              </p>
              <div className="mt-8 flex items-center gap-8 border-t border-white/10 pt-5 font-mono text-[10px] tracking-[0.24em] text-[#8A919E]">
                <div>
                  <span className="block text-[#505663]">FIELD</span>
                  <span className="mt-1 block text-[#E6E9EF]">ACTIVE</span>
                </div>
                <div>
                  <span className="block text-[#505663]">AXIS</span>
                  <span className="mt-1 block text-[#E6E9EF]">+0.14° RAD</span>
                </div>
                <div>
                  <span className="block text-[#505663]">CORE</span>
                  <span className="mt-1 block text-[#6CA4FF]">IGNITED</span>
                </div>
              </div>
            </div>
          </section>

          {/* ==================== SCENE 02 — DECONSTRUCTION ==================== */}
          <section
            id="scene-02"
            className="relative flex min-h-[125vh] items-center justify-end px-6 py-24 md:px-14 lg:pr-28"
          >
            <div data-reveal className="max-w-lg text-left md:text-right">
              <div className="mb-5 flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#6CA4FF] uppercase md:justify-end">
                <span>DECONSTRUCTION</span>
                <span className="h-px w-10 bg-[#4B8BFF]/60" />
                <span>SCENE 02</span>
              </div>
              <h2 className="font-display text-[clamp(2.4rem,5.4vw,4.8rem)] font-medium leading-[0.98] tracking-[-0.03em] text-[#FFFFFF]">
                Form separated to its truth.
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-[#A6AEBD] md:text-base">
                Eight articulated armor octants, twelve radial blades, and three
                counter-rotating gimbal rings decouple along independent vectors,
                exposing the quantum lattice within.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-5 font-mono text-[10px] tracking-[0.22em]">
                <div>
                  <span className="block text-[#505663]">SHELLS</span>
                  <span className="mt-1 block text-[#E6E9EF]">08</span>
                </div>
                <div>
                  <span className="block text-[#505663]">BLADES</span>
                  <span className="mt-1 block text-[#E6E9EF]">12</span>
                </div>
                <div>
                  <span className="block text-[#505663]">GIMBALS</span>
                  <span className="mt-1 block text-[#6CA4FF]">03</span>
                </div>
              </div>
            </div>
          </section>

          {/* ==================== SCENE 03 — RECONSTRUCTION ==================== */}
          <section
            id="scene-03"
            className="relative flex min-h-[110vh] items-end px-6 pb-28 pt-24 md:px-14"
          >
            <div data-reveal className="max-w-xl">
              <div className="mb-5 flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#6CA4FF] uppercase">
                <span>SCENE 03</span>
                <span className="h-px w-10 bg-[#4B8BFF]/60" />
                <span>RECONSTRUCTION</span>
              </div>
              <h2 className="font-display text-[clamp(2.4rem,5.2vw,4.6rem)] font-medium leading-[0.98] tracking-[-0.03em] text-[#FFFFFF]">
                Every fragment returns to equilibrium.
              </h2>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-[#A6AEBD] md:text-base">
                Scroll forward or back—every vector locks into exact mathematical
                synchronization with your movement. Zero tolerance. Absolute
                reversibility.
              </p>
            </div>
          </section>

          {/* ==================== SCENE 04 — DIMENSION SHIFT ==================== */}
          <section
            id="scene-04"
            className="relative flex min-h-[120vh] flex-col items-center justify-center px-6 py-24 text-center md:px-14"
          >
            <div data-reveal className="max-w-3xl">
              <p className="font-mono text-[10px] tracking-[0.34em] text-[#6CA4FF] uppercase">
                SCENE 04 — DIMENSION SHIFT
              </p>
              <h2 className="mt-5 font-display text-[clamp(2.6rem,6.6vw,6rem)] font-semibold leading-[0.92] tracking-[-0.04em] text-[#FFFFFF]">
                PASS THROUGH
                <span className="block text-stroke-silver">THE APERTURE</span>
              </h2>
              <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-[#C2CCE0]/85 md:text-base">
                Cross the central threshold as light, atmosphere, and spatial
                geometry invert into a new dimension.
              </p>
            </div>
          </section>

          {/* ==================== SCENE 05 — FINAL FORM ==================== */}
          <section
            id="scene-05"
            className="relative flex min-h-[115vh] items-center justify-between px-6 py-24 md:px-14 lg:pr-28"
          >
            <div data-reveal className="ml-auto max-w-xl text-left md:text-right">
              <div className="mb-5 flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#6CA4FF] uppercase md:justify-end">
                <span>FINAL FORM</span>
                <span className="h-px w-10 bg-[#4B8BFF]/60" />
                <span>SCENE 05</span>
              </div>
              <h2 className="font-display text-[clamp(2.6rem,5.8vw,5.4rem)] font-semibold leading-[0.94] tracking-[-0.035em] text-[#FFFFFF]">
                ENGINEERED
                <span className="block text-[#9EA8BA]">BEYOND LIMITS.</span>
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-[#A6AEBD] md:text-base">
                The complete architecture emerges—calibrated, balanced, and
                suspended between physical materiality and digital light.
              </p>
            </div>
          </section>
        </div>

        {/* ==================== INNOVATIONS — 3 DISTINCT VISUAL IDENTITIES ==================== */}
        <section
          id="innovations"
          className="relative z-20 border-t border-white/10 bg-[#050507]/92 backdrop-blur-sm"
        >
          {/* 01 PRECISION — Architectural Technical Blueprint Band */}
          <div className="relative overflow-hidden border-b border-white/10 px-6 py-28 md:px-14 md:py-36">
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
                backgroundSize: "96px 96px",
              }}
            />
            <div className="relative mx-auto grid max-w-7xl items-end gap-12 lg:grid-cols-12">
              <div data-reveal className="lg:col-span-7">
                <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#6CA4FF] uppercase">
                  <Compass className="h-3.5 w-3.5" />
                  <span>INNOVATION 01 / 03</span>
                </div>
                <h3 className="mt-6 font-display text-[clamp(3rem,7.2vw,6.8rem)] font-semibold leading-[0.88] tracking-[-0.04em] text-[#FFFFFF]">
                  PRECISION
                </h3>
                <p className="mt-6 max-w-lg text-lg text-[#C4CCD9] md:text-xl">
                  &ldquo;Every detail has a purpose.&rdquo;
                </p>
              </div>
              <div
                data-parallax="24"
                className="flex flex-col gap-5 border-l border-white/15 pl-6 lg:col-span-5"
              >
                <div className="font-mono text-[11px] tracking-[0.22em] text-[#8A919E]">
                  TOLERANCE: ±0.004 MM
                </div>
                <p className="text-sm leading-relaxed text-[#9AA3B3]">
                  From anisotropic brushed-metal micro-surfaces to sub-pixel
                  scroll choreography, nothing exists by coincidence. Every
                  transition is tuned for physical weight and optical calm.
                </p>
                <div className="hairline-rule w-full" />
                <div className="flex justify-between font-mono text-[10px] tracking-[0.22em] text-[#6CA4FF]">
                  <span>PBR PIPELINE</span>
                  <span>60 FPS TARGET</span>
                </div>
              </div>
            </div>
          </div>

          {/* 02 DIMENSION — High-Contrast Asymmetric Split */}
          <div className="relative overflow-hidden border-b border-white/10 bg-[#080A11] px-6 py-28 md:px-14 md:py-36">
            <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-12">
              <div
                data-parallax="30"
                className="order-2 flex items-center justify-center lg:order-1 lg:col-span-5"
              >
                {/* Architectural concentric wireframe visual */}
                <div className="relative aspect-square w-full max-w-[340px]">
                  <div className="absolute inset-0 rounded-full border border-white/12" />
                  <div className="absolute inset-7 rounded-full border border-[#4B8BFF]/35" />
                  <div className="absolute inset-14 rotate-45 border border-white/22" />
                  <div className="absolute inset-20 rounded-full border border-dashed border-[#6CA4FF]/45" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-3 w-3 rounded-full bg-[#4B8BFF] shadow-[0_0_32px_rgba(75,139,255,0.95)]" />
                  </div>
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.28em] text-[#6CA4FF]">
                    DEPTH AXIS — Z / 1.65 IOR
                  </span>
                </div>
              </div>

              <div data-reveal className="order-1 lg:order-2 lg:col-span-7">
                <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#6CA4FF] uppercase">
                  <Layers className="h-3.5 w-3.5" />
                  <span>INNOVATION 02 / 03</span>
                </div>
                <h3 className="mt-6 font-display text-[clamp(3rem,7.2vw,6.8rem)] font-semibold leading-[0.88] tracking-[-0.04em] text-[#FFFFFF]">
                  DIMENSION
                </h3>
                <p className="mt-6 max-w-lg text-lg text-[#C4CCD9] md:text-xl">
                  &ldquo;Beyond the limitations of conventional design.&rdquo;
                </p>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-[#8E97A8]">
                  Interfaces were never meant to remain trapped inside flat
                  rectangles. Depth, perspective, volumetric rim light, and
                  spatial motion transform scrolling into a physical journey.
                </p>
              </div>
            </div>
          </div>

          {/* 03 EVOLUTION — Monumental Cadence & Horizontal Energy Band */}
          <div className="relative overflow-hidden px-6 py-28 md:px-14 md:py-36">
            <div className="mx-auto max-w-7xl">
              <div data-reveal className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
                <div>
                  <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#6CA4FF] uppercase">
                    <Cpu className="h-3.5 w-3.5" />
                    <span>INNOVATION 03 / 03</span>
                  </div>
                  <h3 className="mt-6 font-display text-[clamp(3rem,7.2vw,6.8rem)] font-semibold leading-[0.88] tracking-[-0.04em] text-[#FFFFFF]">
                    EVOLUTION
                  </h3>
                  <p className="mt-6 max-w-lg text-lg text-[#C4CCD9] md:text-xl">
                    &ldquo;Built for what comes next.&rdquo;
                  </p>
                </div>

                <div className="max-w-sm border-t border-white/15 pt-5 lg:border-t-0 lg:border-l lg:pl-7 lg:pt-0">
                  <p className="text-sm leading-relaxed text-[#9AA3B3]">
                    Adaptive DPR scaling, procedural zero-latency shaders,
                    hardware-accelerated transforms, and reduced-motion fidelity
                    ensure effortless performance across desktop and mobile.
                  </p>
                </div>
              </div>

              {/* Architectural metric strip */}
              <div className="mt-20 grid grid-cols-2 gap-8 border-t border-white/12 pt-10 md:grid-cols-4">
                {[
                  { k: "ARCHITECTURE", v: "NEXT.JS 15" },
                  { k: "RENDER CORE", v: "THREE.JS R174" },
                  { k: "CHOREOGRAPHY", v: "GSAP + LENIS" },
                  { k: "EXPERIENCE", v: "RESPONSIVE" },
                ].map((item) => (
                  <div key={item.k}>
                    <span className="font-mono text-[10px] tracking-[0.26em] text-[#505663]">
                      {item.k}
                    </span>
                    <span className="mt-2 block font-display text-lg font-medium tracking-[0.06em] text-[#E6E9EF] md:text-xl">
                      {item.v}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== FULL-SCREEN MANIFESTO ==================== */}
        <section
          id="manifesto"
          className="relative z-20 flex min-h-screen flex-col items-center justify-center border-t border-white/10 bg-[#040406] px-6 py-28 text-center md:px-14"
        >
          <div className="mx-auto max-w-6xl">
            <p className="font-mono text-[10px] tracking-[0.36em] text-[#6CA4FF] uppercase">
              MANIFESTO
            </p>
            <h2
              data-reveal
              className="mt-8 font-display text-[clamp(2.4rem,6.4vw,6.2rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-[#FFFFFF]"
            >
              WE DON&apos;T FOLLOW
              <br />
              <span className="text-[#8E96A6]">THE FUTURE.</span>
            </h2>
            <div className="mx-auto my-10 h-px w-24 bg-[#4B8BFF]" />
            <h2
              data-reveal
              className="font-display text-[clamp(2.4rem,6.4vw,6.2rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-[#FFFFFF]"
            >
              WE BUILD WHAT
              <br />
              <span className="text-stroke-silver">COMES NEXT.</span>
            </h2>
          </div>
        </section>

        {/* ==================== FINAL CTA ==================== */}
        <section className="relative z-20 overflow-hidden border-t border-white/10 bg-gradient-to-b from-[#050507] via-[#070B16] to-[#050507] px-6 py-32 text-center md:px-14 md:py-44">
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[120px]"
            style={{
              background:
                "radial-gradient(circle, rgba(75,139,255,0.65) 0%, rgba(75,139,255,0) 70%)",
            }}
          />

          <div className="relative mx-auto max-w-4xl">
            <p className="font-mono text-[10px] tracking-[0.36em] text-[#6CA4FF] uppercase">
              BEYOND THE HORIZON
            </p>
            <h2
              data-reveal
              className="mt-6 font-display text-[clamp(2.8rem,7vw,6.6rem)] font-semibold leading-[0.92] tracking-[-0.04em] text-[#FFFFFF]"
            >
              ENTER THE NEXT
              <span className="block text-[#A2AAB9]">DIMENSION.</span>
            </h2>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
              <MagneticButton
                onClick={handleReplay}
                cursorLabel="REPLAY"
                className="inline-flex items-center gap-3 border border-[#4B8BFF]/80 bg-[#4B8BFF]/15 px-8 py-4 font-mono text-[11px] tracking-[0.26em] text-[#FFFFFF] uppercase transition-colors duration-300 hover:bg-[#4B8BFF]/28"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>EXPERIENCE AGAIN</span>
              </MagneticButton>

              <MagneticButton
                onClick={() => setModalOpen(true)}
                cursorLabel="INDEX"
                className="inline-flex items-center gap-3 border border-white/20 bg-transparent px-8 py-4 font-mono text-[11px] tracking-[0.26em] text-[#E6E9EF] uppercase transition-colors duration-300 hover:border-white/50 hover:bg-white/5"
              >
                <span>ARCHITECTURE INDEX</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>
            </div>
          </div>
        </section>
      </main>

      {/* ==================== FOOTER & CREATOR OWNERSHIP ==================== */}
      <footer className="relative z-20 border-t border-white/10 bg-[#050507] px-6 py-14 md:px-14 md:py-16">
        <div className="mx-auto flex max-w-7xl flex-col gap-10">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-[#4B8BFF]" />
                <span className="font-display text-lg font-semibold tracking-[0.38em] text-[#FFFFFF]">
                  OBSIDIAN
                </span>
              </div>
              <p className="mt-3 font-mono text-[10px] tracking-[0.28em] text-[#8A919E] uppercase">
                THE FUTURE IS NOT FLAT.
              </p>
            </div>

            <div className="flex flex-wrap gap-6 font-mono text-[10px] tracking-[0.24em] text-[#8A919E] uppercase">
              <button
                onClick={() => handleNavigate("hero")}
                className="transition-colors hover:text-[#FFFFFF]"
              >
                ORIGIN
              </button>
              <button
                onClick={() => handleNavigate("scene-02")}
                className="transition-colors hover:text-[#FFFFFF]"
              >
                DECONSTRUCTION
              </button>
              <button
                onClick={() => handleNavigate("innovations")}
                className="transition-colors hover:text-[#FFFFFF]"
              >
                INNOVATIONS
              </button>
              <button
                onClick={() => handleNavigate("manifesto")}
                className="transition-colors hover:text-[#FFFFFF]"
              >
                MANIFESTO
              </button>
            </div>
          </div>

          <div className="hairline-rule w-full" />

          <div className="flex flex-col justify-between gap-4 text-[11px] text-[#8A919E] sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-5">
              <span className="font-mono text-[10px] tracking-[0.24em] text-[#E6E9EF] uppercase">
                CREATED BY PRAJEETH RAMANNA
              </span>
              <span className="hidden text-white/20 sm:inline">|</span>
              <span>© 2026 Prajeeth Ramanna. All Rights Reserved.</span>
            </div>

            <p className="font-mono text-[9px] tracking-[0.18em] text-[#505663]">
              Built with Next.js, Three.js, React Three Fiber, GSAP, Framer
              Motion, Lenis &amp; Lucide.
            </p>
          </div>
        </div>
      </footer>

      {/* Technical Architecture Dossier Modal */}
      <ExperienceModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onReplay={handleReplay}
      />
    </div>
  );
}
