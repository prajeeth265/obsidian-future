"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { createBrushedMetalTextures, createParticleTexture } from "@/lib/proceduralTextures";
import { clamp, lerp, mapRange, sceneState, smoothstep } from "@/lib/sceneState";

interface OctantConfig {
  id: number;
  dir: THREE.Vector3;
  rotAxis: THREE.Vector3;
  phase: number;
}

interface BladeConfig {
  id: number;
  angle: number;
  tilt: number;
  radius: number;
  height: number;
}

export function ObsidianMonolith() {
  const rootRef = useRef<THREE.Group>(null);
  const coreGroupRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const innerLatticeRef = useRef<THREE.Mesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);

  const octantRefs = useRef<(THREE.Group | null)[]>([]);
  const bladeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);
  const strutGroupRef = useRef<THREE.Group>(null);
  const tunnelGroupRef = useRef<THREE.Group>(null);
  const portalMatRefs = useRef<THREE.MeshBasicMaterial[]>([]);
  const floorMatRef = useRef<THREE.LineBasicMaterial | null>(null);
  const particlesRef = useRef<THREE.Points>(null);

  // Pre-compute octant corner directions (8 corners of a cube)
  const octants = useMemo<OctantConfig[]>(() => {
    const dirs: OctantConfig[] = [];
    let id = 0;
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        for (const z of [-1, 1]) {
          dirs.push({
            id: id++,
            dir: new THREE.Vector3(x, y, z).normalize(),
            rotAxis: new THREE.Vector3(-y, x, z * 0.5).normalize(),
            phase: id * 0.78,
          });
        }
      }
    }
    return dirs;
  }, []);

  // Pre-compute 12 radial architectural blades
  const blades = useMemo<BladeConfig[]>(() => {
    return Array.from({ length: 12 }, (_, i) => ({
      id: i,
      angle: (i / 12) * Math.PI * 2,
      tilt: (i % 2 === 0 ? 1 : -1) * 0.18,
      radius: 1.56,
      height: i % 3 === 0 ? 2.15 : 1.55,
    }));
  }, []);

  // Procedural textures
  const textures = useMemo(() => {
    if (typeof document === "undefined") return null;
    const metal = createBrushedMetalTextures(512);
    const particle = createParticleTexture();
    return { metal, particle };
  }, []);

  // Chamfered octant plate geometry
  const octantGeometry = useMemo(() => {
    const s = 0.52;
    const shape = new THREE.Shape();
    const chamfer = 0.12;
    shape.moveTo(-s + chamfer, -s);
    shape.lineTo(s - chamfer, -s);
    shape.lineTo(s, -s + chamfer);
    shape.lineTo(s, s - chamfer);
    shape.lineTo(s - chamfer, s);
    shape.lineTo(-s + chamfer, s);
    shape.lineTo(-s, s - chamfer);
    shape.lineTo(-s, -s + chamfer);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.055,
      bevelSegments: 3,
      curveSegments: 2,
    });
    geo.center();
    return geo;
  }, []);

  // Sculptural vertical blade fin geometry
  const bladeGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.75);
    shape.lineTo(0.11, -0.58);
    shape.lineTo(0.11, 0.58);
    shape.lineTo(0, 0.78);
    shape.lineTo(-0.07, 0.62);
    shape.lineTo(-0.07, -0.62);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 2,
    });
    geo.center();
    return geo;
  }, []);

  // Architectural recessed floor grid lines
  const floorGridGeometry = useMemo(() => {
    const points: number[] = [];
    const extent = 26;
    const step = 2;
    for (let i = -extent; i <= extent; i += step) {
      points.push(-extent, 0, i, extent, 0, i);
      points.push(i, 0, -extent, i, 0, extent);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    return geo;
  }, []);

  // Atmospheric depth dust particles
  const particleGeometry = useMemo(() => {
    const count = sceneState.isMobile ? 420 : 950;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const silver = new THREE.Color("#cfd8e8");
    const blue = new THREE.Color("#4b8bff");

    let seed = 9187;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const r = 2.6 + Math.pow(rand(), 0.75) * 14.5;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.72;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 3.0;

      const mix = rand() > 0.68 ? 1 : rand() * 0.35;
      const c = silver.clone().lerp(blue, mix);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  // Shared materials with disposal
  const materials = useMemo(() => {
    const titanium = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1c2029"),
      metalness: 0.94,
      roughness: 0.22,
      roughnessMap: textures?.metal.roughnessMap ?? null,
      bumpMap: textures?.metal.bumpMap ?? null,
      bumpScale: 0.015,
      envMapIntensity: 1.55,
    });

    const silverEdge = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#cfd6e3"),
      metalness: 0.98,
      roughness: 0.12,
      envMapIntensity: 1.85,
    });

    const obsidianGlass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#070b14"),
      metalness: 0.15,
      roughness: 0.08,
      transmission: 0.55,
      thickness: 1.2,
      ior: 1.65,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 2.0,
    });

    const coreEmissive = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#7cb4ff"),
      emissive: new THREE.Color("#3b82f6"),
      emissiveIntensity: 1.8,
      roughness: 0.2,
      metalness: 0.5,
      toneMapped: false,
    });

    const latticeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#6ca4ff"),
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });

    const strutMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#8da2c4"),
      metalness: 0.9,
      roughness: 0.25,
      emissive: new THREE.Color("#1d4ed8"),
      emissiveIntensity: 0.35,
    });

    const tunnelFrameMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#222c3e"),
      metalness: 0.92,
      roughness: 0.2,
      emissive: new THREE.Color("#1e3a8a"),
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.0,
    });

    return {
      titanium,
      silverEdge,
      obsidianGlass,
      coreEmissive,
      latticeMat,
      strutMat,
      tunnelFrameMat,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      textures?.metal.dispose();
      textures?.particle.dispose();
      octantGeometry.dispose();
      bladeGeometry.dispose();
      floorGridGeometry.dispose();
      particleGeometry.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, octantGeometry, bladeGeometry, floorGridGeometry, particleGeometry, materials]);

  // Pre-allocated temp vectors to avoid GC churn inside useFrame
  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const portalFrames = useMemo(() => Array.from({ length: 10 }, (_, i) => i), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = sceneState.progress;
    const reduced = sceneState.reducedMotion;
    const motionFactor = reduced ? 0.15 : 1.0;

    // Smooth pointer tracking
    sceneState.pointerX = lerp(sceneState.pointerX, sceneState.targetPointerX, clamp(dt * 4.2));
    sceneState.pointerY = lerp(sceneState.pointerY, sceneState.targetPointerY, clamp(dt * 4.2));

    // ---- Scroll Choreography Factors (100% Reversible) ----
    // 0.00 - 0.14 : Hero (calm floating presence)
    // 0.14 - 0.34 : Scene 01 Awakening (core ignites, rings accelerate)
    // 0.34 - 0.56 : Scene 02 Deconstruction (octants & blades explode cleanly)
    // 0.56 - 0.72 : Scene 03 Reconstruction (everything locks back razor-tight)
    // 0.72 - 0.87 : Scene 04 Dimension Shift (aperture opens wide, camera flies through)
    // 0.87 - 1.00 : Scene 05 Final Form (reconfigured sculptural monument)

    const awakening = smoothstep(0.10, 0.32, p);
    const explodeIn = smoothstep(0.32, 0.50, p);
    const explodeOut = smoothstep(0.54, 0.70, p);
    const explosion = clamp(explodeIn - explodeOut, 0, 1);

    const shiftIn = smoothstep(0.70, 0.81, p);
    const shiftOut = smoothstep(0.84, 0.94, p);
    const portalOpen = clamp(shiftIn - shiftOut * 0.65, 0, 1);
    const finalForm = smoothstep(0.85, 0.98, p);

    // Subtle floating idle motion
    const floatY = Math.sin(t * 0.55) * 0.12 * motionFactor * (1 - portalOpen * 0.7);
    const idleYaw = t * 0.12 * motionFactor;

    if (rootRef.current) {
      rootRef.current.position.y = floatY + lerp(0, 0.1, finalForm);
      // Responsive tilt from pointer + continuous scroll rotation
      const scrollRotY =
        p * Math.PI * 2.1 +
        Math.sin(p * Math.PI * 2) * 0.25;
      const targetRotY = idleYaw + scrollRotY + sceneState.pointerX * 0.28;
      const targetRotX =
        lerp(0.14, 0.0, portalOpen) +
        Math.sin(t * 0.3) * 0.05 * motionFactor -
        sceneState.pointerY * 0.2;

      rootRef.current.rotation.y = lerp(rootRef.current.rotation.y, targetRotY, clamp(dt * 4.5));
      rootRef.current.rotation.x = lerp(rootRef.current.rotation.x, targetRotX, clamp(dt * 4.5));
    }

    // Core pulsing & awakening energy
    const pulse = 1 + Math.sin(t * 2.4) * 0.08 * motionFactor;
    const coreIntensity = lerp(0.95, 3.6, awakening) + explosion * 1.4 + portalOpen * 1.9;
    materials.coreEmissive.emissiveIntensity = lerp(
      materials.coreEmissive.emissiveIntensity,
      coreIntensity,
      clamp(dt * 5)
    );
    materials.latticeMat.opacity = lerp(0.14, 0.68, Math.max(awakening * 0.6, explosion));

    if (coreLightRef.current) {
      coreLightRef.current.intensity = lerp(1.6, 8.5, awakening) + explosion * 4.0 + portalOpen * 5.0;
    }

    if (coreGroupRef.current) {
      const coreScale = lerp(0.86, 1.08, awakening) + finalForm * 0.12;
      coreGroupRef.current.scale.setScalar(coreScale * pulse * (1 - portalOpen * 0.35));
      coreGroupRef.current.rotation.y = -t * 0.38 * motionFactor;
      coreGroupRef.current.rotation.z = t * 0.24 * motionFactor;
    }

    if (innerLatticeRef.current) {
      innerLatticeRef.current.rotation.x = t * 0.4 * motionFactor;
      innerLatticeRef.current.rotation.y = -t * 0.28 * motionFactor;
    }

    // Articulated 8 Octant Armor Shells
    octants.forEach((cfg, i) => {
      const group = octantRefs.current[i];
      if (!group) return;

      const baseDist = 0.66;
      const explodedDist = 2.05 + (i % 2) * 0.28;
      const portalDist = 2.65; // Open wide for camera dive through center
      const finalDist = 0.86; // Slightly elevated sculptural spacing in final form

      const dist =
        baseDist +
        explosion * (explodedDist - baseDist) +
        portalOpen * (portalDist - baseDist) * 0.85 +
        finalForm * (finalDist - baseDist) * (1 - portalOpen);

      tempPos.copy(cfg.dir).multiplyScalar(dist);
      group.position.copy(tempPos);

      // Independent rotation on deconstruction
      const rotAmt = explosion * (0.95 + (i % 3) * 0.25) + portalOpen * 0.55;
      group.rotation.set(
        cfg.rotAxis.x * rotAmt,
        cfg.rotAxis.y * rotAmt + finalForm * 0.32,
        cfg.rotAxis.z * rotAmt
      );

      // Subtle scale breathing in final form
      const sc = lerp(1.0, 0.88, explosion * 0.5) * (1 + finalForm * 0.06);
      group.scale.setScalar(sc);
    });

    // 12 Radial Architectural Blades
    blades.forEach((cfg, i) => {
      const mesh = bladeRefs.current[i];
      if (!mesh) return;

      const rad =
        cfg.radius +
        explosion * 1.15 +
        portalOpen * 1.65 +
        finalForm * 0.42;
      const angle = cfg.angle + explosion * 0.25 + t * 0.04 * motionFactor;
      mesh.position.set(
        Math.cos(angle) * rad,
        Math.sin(t * 0.8 + i) * 0.06 * explosion,
        Math.sin(angle) * rad
      );
      mesh.rotation.set(
        cfg.tilt + explosion * (i % 2 === 0 ? 0.5 : -0.5),
        -angle + Math.PI / 2,
        finalForm * 0.22
      );
    });

    // 3 Concentric Gimbal Rings
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = Math.PI * 0.28 + t * 0.16 * motionFactor + p * 2.2;
      ring1Ref.current.rotation.y = t * 0.11 * motionFactor + explosion * 0.8;
      const s1 = 1 + explosion * 0.35 + portalOpen * 0.95 + finalForm * 0.2;
      ring1Ref.current.scale.setScalar(s1);
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = Math.PI * 0.35 - t * 0.2 * motionFactor - p * 1.8;
      ring2Ref.current.rotation.z = Math.PI * 0.18 + explosion * 0.7;
      const s2 = 1 + explosion * 0.45 + portalOpen * 1.2 + finalForm * 0.28;
      ring2Ref.current.scale.setScalar(s2);
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x = -Math.PI * 0.22 + p * 1.4;
      ring3Ref.current.rotation.z = -t * 0.14 * motionFactor + explosion * 1.1;
      const s3 = 1 + explosion * 0.25 + portalOpen * 1.45 + finalForm * 0.34;
      ring3Ref.current.scale.setScalar(s3);
    }

    // Alignment struts become prominent during Deconstruction
    if (strutGroupRef.current) {
      strutGroupRef.current.visible = explosion > 0.02;
      strutGroupRef.current.scale.setScalar(0.8 + explosion * 1.45);
      strutGroupRef.current.rotation.y = t * 0.18 * motionFactor;
    }

    // Dimension Shift Portal Tunnel (Scene 04)
    const tunnelVisibility = smoothstep(0.68, 0.77, p) * (1 - smoothstep(0.88, 0.97, p));
    materials.tunnelFrameMat.opacity = tunnelVisibility * 0.85;
    materials.tunnelFrameMat.emissiveIntensity = 0.4 + tunnelVisibility * 2.1;

    if (tunnelGroupRef.current) {
      tunnelGroupRef.current.visible = tunnelVisibility > 0.01;
      tunnelGroupRef.current.rotation.z = p * 1.8 + t * 0.12 * motionFactor;
    }

    portalMatRefs.current.forEach((mat, i) => {
      if (!mat) return;
      const wave = 0.45 + 0.55 * Math.sin(t * 2.6 - i * 0.55);
      mat.opacity = tunnelVisibility * (0.18 + wave * 0.48);
    });

    // Atmospheric Dust Particles
    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.025 * motionFactor + p * 0.85;
      particlesRef.current.rotation.x = sceneState.pointerY * 0.08 + p * 0.2;
      const pScale = 1 + portalOpen * 0.3;
      particlesRef.current.scale.setScalar(pScale);
    }

    // Floor horizon grid fades smoothly in Awakening and vanishes during Dimension Shift
    if (floorMatRef.current) {
      const floorOpacity =
        mapRange(p, 0.0, 0.28, 0.04, 0.16) * (1 - tunnelVisibility * 0.95) * (1 - finalForm * 0.25);
      floorMatRef.current.opacity = floorOpacity;
    }

    // Mark scene ready on first rendered frame
    if (!sceneState.sceneReady) {
      sceneState.sceneReady = true;
    }
  });

  return (
    <group>
      {/* Main Interactive Monolith */}
      <group ref={rootRef} name="obsidian-monolith">
        {/* Internal Quantum Core */}
        <group ref={coreGroupRef}>
          <mesh ref={coreMeshRef} material={materials.coreEmissive}>
            <octahedronGeometry args={[0.38, 0]} />
          </mesh>
          <mesh material={materials.obsidianGlass}>
            <icosahedronGeometry args={[0.62, 1]} />
          </mesh>
          <mesh ref={innerLatticeRef} material={materials.latticeMat}>
            <icosahedronGeometry args={[0.88, 1]} />
          </mesh>
          <pointLight
            ref={coreLightRef}
            color="#5ea2ff"
            intensity={2.2}
            distance={12}
            decay={2}
          />
        </group>

        {/* Internal Alignment Struts (revealed on Deconstruction) */}
        <group ref={strutGroupRef} visible={false}>
          {[
            [1, 1, 1],
            [-1, 1, 1],
            [1, -1, 1],
            [-1, -1, 1],
          ].map((dir, i) => {
            const vec = new THREE.Vector3(dir[0], dir[1], dir[2]).normalize();
            const quat = new THREE.Quaternion().setFromUnitVectors(
              new THREE.Vector3(0, 1, 0),
              vec
            );
            return (
              <mesh
                key={i}
                quaternion={quat}
                material={materials.strutMat}
              >
                <cylinderGeometry args={[0.012, 0.012, 3.2, 8]} />
              </mesh>
            );
          })}
        </group>

        {/* 8 Articulated Brushed Titanium Armor Octants */}
        {octants.map((cfg, i) => (
          <group
            key={cfg.id}
            ref={(el) => {
              octantRefs.current[i] = el;
            }}
          >
            <mesh
              geometry={octantGeometry}
              material={materials.titanium}
              castShadow
              receiveShadow
            />
            {/* Machined silver edge trim accent */}
            <mesh
              position={[cfg.dir.x * 0.04, cfg.dir.y * 0.04, cfg.dir.z * 0.24]}
              material={materials.silverEdge}
            >
              <boxGeometry args={[0.56, 0.025, 0.025]} />
            </mesh>
          </group>
        ))}

        {/* 12 Radial Monolith Blades */}
        {blades.map((cfg, i) => (
          <mesh
            key={cfg.id}
            ref={(el) => {
              bladeRefs.current[i] = el;
            }}
            geometry={bladeGeometry}
            material={i % 3 === 0 ? materials.silverEdge : materials.titanium}
            scale={[1, cfg.height * 0.52, 1]}
            castShadow
          />
        ))}

        {/* 3 Concentric Machined Gimbal Rings */}
        <group ref={ring1Ref}>
          <mesh material={materials.silverEdge}>
            <torusGeometry args={[2.18, 0.024, 16, 128]} />
          </mesh>
          <mesh material={materials.titanium}>
            <torusGeometry args={[2.24, 0.012, 12, 128]} />
          </mesh>
        </group>

        <group ref={ring2Ref}>
          <mesh material={materials.titanium}>
            <torusGeometry args={[2.56, 0.038, 16, 128, Math.PI * 1.45]} />
          </mesh>
          <mesh material={materials.silverEdge} rotation={[0, 0, Math.PI * 1.52]}>
            <torusGeometry args={[2.56, 0.018, 12, 64, Math.PI * 0.36]} />
          </mesh>
        </group>

        <group ref={ring3Ref}>
          <mesh material={materials.silverEdge}>
            <torusGeometry args={[2.95, 0.014, 12, 128, Math.PI * 1.1]} />
          </mesh>
          <mesh material={materials.silverEdge} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[2.95, 0.014, 12, 128, Math.PI * 0.6]} />
          </mesh>
        </group>
      </group>

      {/* Dimension Shift Warp Tunnel (Scene 04) */}
      <group ref={tunnelGroupRef} position={[0, 0, -2.5]} visible={false}>
        {portalFrames.map((idx) => {
          const z = -idx * 2.1;
          const radius = 2.8 + idx * 0.22;
          return (
            <group key={idx} position={[0, 0, z]} rotation={[0, 0, idx * 0.24]}>
              <mesh material={materials.tunnelFrameMat}>
                <torusGeometry args={[radius, 0.05, 8, 6]} />
              </mesh>
              <mesh>
                <torusGeometry args={[radius - 0.14, 0.014, 8, 64]} />
                <meshBasicMaterial
                  ref={(el) => {
                    if (el) portalMatRefs.current[idx] = el;
                  }}
                  color={idx % 2 === 0 ? "#4b8bff" : "#dce7ff"}
                  transparent
                  opacity={0}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Atmospheric Depth Particles */}
      <points ref={particlesRef} geometry={particleGeometry}>
        <pointsMaterial
          size={0.075}
          map={textures?.particle ?? null}
          vertexColors
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {/* Subtle Architectural Floor Grid Horizon */}
      <lineSegments geometry={floorGridGeometry} position={[0, -3.55, -2]}>
        <lineBasicMaterial
          ref={floorMatRef}
          color="#6b80a6"
          transparent
          opacity={0.06}
          depthWrite={false}
        />
      </lineSegments>
    </group>
  );
}
