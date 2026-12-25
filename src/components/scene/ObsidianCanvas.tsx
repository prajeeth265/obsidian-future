"use client";

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { ObsidianMonolith } from "./ObsidianMonolith";
import { clamp, lerp, sceneState, smoothstep } from "@/lib/sceneState";

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Graceful fallback ensures site remains usable
    sceneState.sceneReady = true;
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-0 flex items-center justify-center bg-[#050507]">
          <div className="relative h-64 w-64 rounded-full border border-white/15 bg-gradient-to-br from-[#0e1526] via-[#050507] to-[#0a0c12] shadow-[0_0_120px_rgba(75,139,255,0.18)]" />
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Scroll-synchronized camera rig and dynamic cinematic lighting director.
 * Every motion is derived purely from sceneState.progress (reversible on scroll-up).
 */
function CameraAndLightingRig() {
  const { camera, scene } = useThree();
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.SpotLight>(null);
  const pointerLightRef = useRef<THREE.PointLight>(null);
  const fogRef = useRef<THREE.FogExp2 | null>(null);

  const colorObsidian = useMemo(() => new THREE.Color("#050507"), []);
  const colorCobalt = useMemo(() => new THREE.Color("#071329"), []);
  const colorFinal = useMemo(() => new THREE.Color("#06070c"), []);
  const currentBg = useMemo(() => new THREE.Color("#050507"), []);
  const lookTarget = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const camTarget = useMemo(() => new THREE.Vector3(0, 0.25, 7.6), []);

  useEffect(() => {
    const fog = new THREE.FogExp2("#050507", 0.055);
    scene.fog = fog;
    scene.background = currentBg;
    fogRef.current = fog;
    return () => {
      scene.fog = null;
    };
  }, [scene, currentBg]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = sceneState.progress;
    const isMob = sceneState.isMobile;
    const zOffset = isMob ? 2.1 : 0;

    // Piecewise smooth cinematic camera choreography across Scenes 00 -> 05
    if (p < 0.14) {
      // Hero: monumental framing with subtle lateral architectural offset
      const t = smoothstep(0.0, 0.14, p);
      camTarget.set(
        lerp(isMob ? 0 : 1.05, isMob ? 0 : 0.45, t),
        lerp(0.2, 0.12, t),
        lerp(7.8 + zOffset, 6.4 + zOffset, t)
      );
      lookTarget.set(lerp(isMob ? 0 : -0.35, 0, t), 0, 0);
    } else if (p < 0.34) {
      // Scene 01 — Awakening: camera pushes closer
      const t = smoothstep(0.14, 0.34, p);
      camTarget.set(
        lerp(isMob ? 0 : 0.45, isMob ? 0 : -0.65, t),
        lerp(0.12, 0.42, t),
        lerp(6.4 + zOffset, 4.9 + zOffset, t)
      );
      lookTarget.set(lerp(0, isMob ? 0 : 0.25, t), 0, 0);
    } else if (p < 0.56) {
      // Scene 02 — Deconstruction: pulls back slightly and orbits to showcase exploded geometry
      const t = smoothstep(0.34, 0.56, p);
      camTarget.set(
        lerp(isMob ? 0 : -0.65, isMob ? 0.5 : 1.85, t),
        lerp(0.42, 0.95, t),
        lerp(4.9 + zOffset, 6.8 + zOffset, t)
      );
      lookTarget.set(0, 0.05, 0);
    } else if (p < 0.72) {
      // Scene 03 — Reconstruction: aligns straight onto the monolith's central axis
      const t = smoothstep(0.56, 0.72, p);
      camTarget.set(
        lerp(isMob ? 0.5 : 1.85, 0, t),
        lerp(0.95, 0.0, t),
        lerp(6.8 + zOffset, 5.2 + zOffset, t)
      );
      lookTarget.set(0, 0, 0);
    } else if (p < 0.87) {
      // Scene 04 — Dimension Shift: plunges straight through the center aperture!
      const t = smoothstep(0.72, 0.87, p);
      camTarget.set(
        Math.sin(t * Math.PI) * 0.18,
        Math.cos(t * Math.PI) * 0.08,
        lerp(5.2 + zOffset, -11.5, t)
      );
      lookTarget.set(0, 0, -24);
    } else {
      // Scene 05 — Final Form: dramatic pullback reveals the transcendent monument
      const t = smoothstep(0.87, 1.0, p);
      camTarget.set(
        lerp(0, isMob ? 0 : -0.9, t),
        lerp(0.15, 0.45, t),
        lerp(11.2 + zOffset, 8.6 + zOffset, t)
      );
      lookTarget.set(0, 0, 0);
    }

    // Subtle pointer parallax applied to camera position
    const px = sceneState.pointerX * (isMob ? 0.12 : 0.42);
    const py = sceneState.pointerY * (isMob ? 0.08 : 0.26);

    camera.position.x = lerp(camera.position.x, camTarget.x + px, clamp(dt * 4.2));
    camera.position.y = lerp(camera.position.y, camTarget.y + py, clamp(dt * 4.2));
    camera.position.z = lerp(camera.position.z, camTarget.z, clamp(dt * 4.2));

    camera.lookAt(lookTarget);

    // Dynamic atmosphere shift into Dimension Shift cobalt chamber
    const shiftFactor =
      smoothstep(0.69, 0.78, p) * (1 - smoothstep(0.86, 0.94, p));
    const finalBlend = smoothstep(0.88, 1.0, p);

    currentBg
      .copy(colorObsidian)
      .lerp(colorCobalt, shiftFactor)
      .lerp(colorFinal, finalBlend * 0.7);
    scene.background = currentBg;

    if (fogRef.current) {
      fogRef.current.color.copy(currentBg);
      fogRef.current.density = lerp(0.058, 0.036, shiftFactor);
    }

    // Dynamic key light intensity
    if (keyLightRef.current) {
      keyLightRef.current.intensity =
        lerp(1.4, 2.8, smoothstep(0.05, 0.36, p)) + shiftFactor * 1.1;
    }

    // Mouse-reactive specular accent light
    if (pointerLightRef.current) {
      pointerLightRef.current.position.set(
        sceneState.pointerX * 4.5,
        sceneState.pointerY * 3.5 + 0.5,
        4.2
      );
      pointerLightRef.current.intensity = 2.6 + shiftFactor * 2.2;
    }

    if (rimLightRef.current) {
      rimLightRef.current.intensity = 3.2 + shiftFactor * 3.0;
    }
  });

  return (
    <>
      <ambientLight intensity={0.34} color="#c4d2eb" />
      <directionalLight
        ref={keyLightRef}
        position={[6, 8, 6]}
        intensity={2.2}
        color="#f5f8ff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />
      <spotLight
        ref={rimLightRef}
        position={[-7, 4, -6]}
        angle={0.48}
        penumbra={0.85}
        intensity={3.4}
        color="#4b8bff"
      />
      <directionalLight
        position={[0, -5, 4]}
        intensity={0.55}
        color="#8aa8d8"
      />
      <pointLight
        ref={pointerLightRef}
        color="#6ca4ff"
        intensity={2.6}
        distance={14}
        decay={2}
      />

      {/* Procedural dark architectural studio reflections (no external HDR download) */}
      <Environment resolution={256} frames={1} environmentIntensity={1.2}>
        <Lightformer
          form="rect"
          intensity={4.2}
          position={[0, 8, 3]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[20, 3.2, 1]}
          color="#eef3fb"
        />
        <Lightformer
          form="rect"
          intensity={3.2}
          position={[-9, 2, 4]}
          rotation={[0, Math.PI / 2.4, 0]}
          scale={[14, 2.0, 1]}
          color="#82b6ff"
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          position={[9, -1, 4]}
          rotation={[0, -Math.PI / 2.4, 0]}
          scale={[14, 1.8, 1]}
          color="#d8e0ee"
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[0, 0, 10]}
          rotation={[0, Math.PI, 0]}
          scale={[12, 8, 1]}
          color="#7f93b8"
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          position={[0, 0, -10]}
          scale={12}
          color="#4b8bff"
        />
      </Environment>
    </>
  );
}

export function ObsidianCanvas() {
  const [dpr, setDpr] = useState<[number, number]>([1, 1.75]);

  useEffect(() => {
    const updateViewport = () => {
      const mobile = window.innerWidth < 768;
      sceneState.isMobile = mobile;
      setDpr(mobile ? [1, 1.25] : [1, 1.75]);
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    sceneState.reducedMotion = motionQuery.matches;
    const handleMotion = (e: MediaQueryListEvent) => {
      sceneState.reducedMotion = e.matches;
    };

    const handlePointerMove = (e: PointerEvent) => {
      sceneState.targetPointerX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.targetPointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    updateViewport();
    window.addEventListener("resize", updateViewport, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    motionQuery.addEventListener("change", handleMotion);

    return () => {
      window.removeEventListener("resize", updateViewport);
      window.removeEventListener("pointermove", handlePointerMove);
      motionQuery.removeEventListener("change", handleMotion);
    };
  }, []);

  return (
    <WebGLErrorBoundary>
      <div
        className="fixed inset-0 z-0 h-screen w-full overflow-hidden bg-[#050507]"
        aria-hidden="true"
      >
        <Canvas
          shadows
          dpr={dpr}
          camera={{ position: [1.05, 0.2, 7.8], fov: 40, near: 0.1, far: 80 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <CameraAndLightingRig />
          <ObsidianMonolith />
        </Canvas>

        {/* Subtle cinematic vignette to frame typography */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, rgba(5,5,7,0) 36%, rgba(5,5,7,0.58) 100%)",
          }}
        />
      </div>
    </WebGLErrorBoundary>
  );
}
