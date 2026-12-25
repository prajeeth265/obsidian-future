import * as THREE from "three";

/**
 * Generates procedural brushed titanium textures (bump + roughness)
 * so metallic surfaces catch razor-sharp anisotropic highlights
 * with zero external texture download latency.
 */
export function createBrushedMetalTextures(size = 512): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  if (rCtx && bCtx) {
    // Base neutral graphite
    rCtx.fillStyle = "#3a3a3a";
    rCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    // Deterministic pseudo-random generator for clean consistency
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Fine directional brushed streaks
    for (let i = 0; i < 1600; i++) {
      const y = rand() * size;
      const len = size * (0.25 + rand() * 0.75);
      const x = rand() * (size - len * 0.4);
      const shade = Math.floor(40 + rand() * 56);
      const alpha = 0.08 + rand() * 0.14;

      rCtx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${alpha})`;
      rCtx.fillRect(x, y, len, 1);

      const bShade = Math.floor(112 + rand() * 34);
      bCtx.fillStyle = `rgba(${bShade}, ${bShade}, ${bShade}, ${alpha})`;
      bCtx.fillRect(x, y, len, 1);
    }

    // Subtle machined seam lines
    rCtx.strokeStyle = "rgba(180, 180, 180, 0.22)";
    rCtx.lineWidth = 1;
    bCtx.strokeStyle = "rgba(40, 40, 40, 0.35)";
    bCtx.lineWidth = 1;
    for (let k = 1; k < 4; k++) {
      const pos = (size / 4) * k;
      rCtx.beginPath();
      rCtx.moveTo(0, pos);
      rCtx.lineTo(size, pos);
      rCtx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(0, pos);
      bCtx.lineTo(size, pos);
      bCtx.stroke();
    }
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return {
    roughnessMap,
    bumpMap,
    dispose: () => {
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Generates a soft circular radial sprite texture for atmospheric dust particles.
 */
export function createParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
    gradient.addColorStop(0.28, "rgba(180, 212, 255, 0.72)");
    gradient.addColorStop(0.65, "rgba(75, 139, 255, 0.16)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}
