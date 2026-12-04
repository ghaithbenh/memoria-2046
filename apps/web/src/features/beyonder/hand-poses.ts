// Hand shapes shared by the 3D scene and the 2D intro figure. No three.js
// here, so the home page can draw the Beyonder without loading the 3D engine.
import type { Point2 } from '@/features/gestures/gesture-interpreter';

/** MediaPipe hand topology: 21 landmarks, 21 bones. */
export const HAND_BONES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];

/** An open hand at rest, in normalised image coordinates (y down). */
export const REST_POSE: Point2[] = [
  { x: 0.5, y: 0.9 },
  { x: 0.42, y: 0.82 }, { x: 0.36, y: 0.74 }, { x: 0.31, y: 0.67 }, { x: 0.27, y: 0.61 },
  { x: 0.44, y: 0.62 }, { x: 0.43, y: 0.52 }, { x: 0.425, y: 0.45 }, { x: 0.42, y: 0.39 },
  { x: 0.5, y: 0.6 }, { x: 0.5, y: 0.49 }, { x: 0.5, y: 0.41 }, { x: 0.5, y: 0.34 },
  { x: 0.56, y: 0.62 }, { x: 0.57, y: 0.52 }, { x: 0.575, y: 0.45 }, { x: 0.58, y: 0.39 },
  { x: 0.62, y: 0.66 }, { x: 0.64, y: 0.58 }, { x: 0.655, y: 0.52 }, { x: 0.67, y: 0.47 },
];

export type DemoPose = 'one' | 'two' | 'open' | 'fist' | 'thumb';

/**
 * A demo hand for the intro, in the same space as MediaPipe landmarks.
 * `dy` shifts the whole hand down (a flick).
 */
export function demoHand(kind: DemoPose, dy = 0): Point2[] {
  const raised = {
    one: [true, false, false, false],
    two: [true, true, false, false],
    open: [true, true, true, true],
    fist: [false, false, false, false],
    thumb: [false, false, false, false],
  }[kind];
  const thumb: [number, number][] =
    kind === 'thumb'
      ? [[0.42, 0.78], [0.4, 0.68], [0.39, 0.59], [0.385, 0.5]]
      : kind === 'fist'
        ? [[0.44, 0.8], [0.46, 0.74], [0.49, 0.7], [0.52, 0.68]]
        : [[0.42, 0.82], [0.37, 0.75], [0.33, 0.7], [0.3, 0.65]];
  const points: Point2[] = [];
  const add = (x: number, y: number) => points.push({ x: x - 0.12, y: y - 0.1 + dy, z: 0 });
  add(0.5, 0.9);
  thumb.forEach(([x, y]) => add(x, y));
  // Fingers fan out from the palm and differ in length, like a real hand.
  const lengths = [0.95, 1, 0.94, 0.78];
  [0.44, 0.5, 0.56, 0.62].forEach((x, i) => {
    const fan = x - 0.53;
    const reach = lengths[i]!;
    add(x, 0.64);
    if (raised[i]) {
      add(x + fan * 0.35, 0.64 - 0.11 * reach);
      add(x + fan * 0.6, 0.64 - 0.19 * reach);
      add(x + fan * 0.85, 0.64 - 0.26 * reach);
    } else {
      add(x + fan * 0.2, 0.56);
      add(x + fan * 0.1 + 0.015, 0.6);
      add(x + 0.015, 0.64);
    }
  });
  return points;
}
