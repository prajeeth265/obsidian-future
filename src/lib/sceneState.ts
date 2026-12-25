export interface SceneRuntimeState {
  /** Normalized scroll progress across the 3D storytelling sequence (0..1) */
  progress: number;
  /** Overall page scroll progress (0..1) */
  pageProgress: number;
  /** Active storytelling scene index (0..5) */
  activeScene: number;
  /** Smooth pointer coordinates in NDC (-1..1) */
  pointerX: number;
  pointerY: number;
  /** Raw pointer target coordinates in NDC (-1..1) */
  targetPointerX: number;
  targetPointerY: number;
  /** Scroll velocity for subtle reactive motion */
  velocity: number;
  /** Whether the 3D scene has compiled and rendered its first frame */
  sceneReady: boolean;
  /** Whether reduced motion is preferred */
  reducedMotion: boolean;
  /** Whether viewport is compact / mobile */
  isMobile: boolean;
}

export const sceneState: SceneRuntimeState = {
  progress: 0,
  pageProgress: 0,
  activeScene: 0,
  pointerX: 0,
  pointerY: 0,
  targetPointerX: 0,
  targetPointerY: 0,
  velocity: 0,
  sceneReady: false,
  reducedMotion: false,
  isMobile: false,
};

export const SCENES = [
  {
    id: "hero",
    code: "00",
    label: "ORIGIN",
    range: [0, 0.14] as const,
  },
  {
    id: "scene-01",
    code: "01",
    label: "AWAKENING",
    range: [0.14, 0.34] as const,
  },
  {
    id: "scene-02",
    code: "02",
    label: "DECONSTRUCTION",
    range: [0.34, 0.56] as const,
  },
  {
    id: "scene-03",
    code: "03",
    label: "RECONSTRUCTION",
    range: [0.56, 0.72] as const,
  },
  {
    id: "scene-04",
    code: "04",
    label: "DIMENSION SHIFT",
    range: [0.72, 0.87] as const,
  },
  {
    id: "scene-05",
    code: "05",
    label: "FINAL FORM",
    range: [0.87, 1.0] as const,
  },
] as const;

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  useSmoothstep = true
): number {
  const raw = clamp((value - inMin) / (inMax - inMin), 0, 1);
  const t = useSmoothstep ? raw * raw * (3 - 2 * raw) : raw;
  return lerp(outMin, outMax, t);
}
