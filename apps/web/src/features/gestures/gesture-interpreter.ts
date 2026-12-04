// Usage: const out = interpreter.update(landmarks, 'Open_Palm', performance.now());
//
// Turns raw MediaPipe frames into museum commands. Pure logic (no camera, no
// DOM) so it can be exercised with synthetic frames.
//
//   ☝ one finger flicked down   → next year (into the future)
//   ✌ two fingers flicked down  → previous year (back to the past)
//   swipe left / right          → next / previous year
//   👍 held                      → jump to the other era
//   ✋ held                      → open the work
//   ✊ held                      → sleep (camera off)

export interface Point2 {
  x: number;
  y: number;
  z?: number;
}

export type HandGesture =
  | 'none'
  | 'open'
  | 'fist'
  | 'point'
  | 'victory'
  | 'thumbUp'
  | 'thumbDown'
  | 'love';

export type NavCommand = 'next' | 'prev' | 'open' | 'switchEra' | 'sleep';

export interface InterpretedFrame {
  gesture: HandGesture;
  /** 0 → 1 while a hold gesture charges. */
  hold: number;
  command: NavCommand | null;
}

const NAMES: Record<string, HandGesture> = {
  Open_Palm: 'open',
  Closed_Fist: 'fist',
  Pointing_Up: 'point',
  Victory: 'victory',
  Thumb_Up: 'thumbUp',
  Thumb_Down: 'thumbDown',
  ILoveYou: 'love',
};

/** How long each gesture must be held, still, to fire. */
const HOLD_MS: Partial<Record<HandGesture, number>> = { open: 900, thumbUp: 700, fist: 750 };
const HOLD_COMMAND: Partial<Record<HandGesture, NavCommand>> = {
  open: 'open',
  thumbUp: 'switchEra',
  fist: 'sleep',
};

const WINDOW_MS = 380;
const SWIPE_DISTANCE = 0.2; // fraction of the frame width
const FLICK_DISTANCE = 0.1; // fraction of the frame height
const STILL_RADIUS = 0.05; // how far the palm may wander while a hold charges
const COOLDOWN_MS = 700;
const PALM = [0, 5, 9, 13, 17];
/** [pip, tip] for index, middle, ring, pinky. */
const FINGERS: [number, number][] = [
  [6, 8],
  [10, 12],
  [14, 16],
  [18, 20],
];

type FingerPose = 'one' | 'two' | null;

function distance(a: Point2, b: Point2) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Which fingers are raised, from geometry alone: a finger is extended when its
 * tip is clearly farther from the wrist than its middle joint. Works whatever
 * the hand's orientation, and does not flicker while the hand moves.
 */
export function fingerPose(landmarks: Point2[]): FingerPose {
  const wrist = landmarks[0]!;
  const up = FINGERS.map(
    ([pip, tip]) => distance(wrist, landmarks[tip]!) > distance(wrist, landmarks[pip]!) * 1.12,
  );
  const [index, middle, ring, pinky] = up;
  if (index && !middle && !ring && !pinky) return 'one';
  if (index && middle && !ring && !pinky) return 'two';
  return null;
}

interface Sample {
  x: number;
  tipY: number;
  pose: FingerPose;
  t: number;
}

export class GestureInterpreter {
  private trail: Sample[] = [];
  private current: HandGesture = 'none';
  private since = 0;
  private anchor = 0;
  private latched = false;
  private cooldownUntil = 0;

  reset() {
    this.trail = [];
    this.current = 'none';
    this.latched = false;
  }

  update(landmarks: Point2[] | null | undefined, categoryName: string, now: number): InterpretedFrame {
    if (!landmarks || landmarks.length < 21) {
      this.reset();
      return { gesture: 'none', hold: 0, command: null };
    }

    const pose = fingerPose(landmarks);
    // Our own finger count wins over the model's label, which lags during motion.
    const gesture: HandGesture =
      pose === 'one' ? 'point' : pose === 'two' ? 'victory' : (NAMES[categoryName] ?? 'none');

    // Mirror x so "move your hand left" means left on screen.
    const x = 1 - PALM.reduce((sum, i) => sum + landmarks[i]!.x, 0) / PALM.length;
    const tipY =
      pose === 'two' ? (landmarks[8]!.y + landmarks[12]!.y) / 2 : landmarks[8]!.y;

    this.trail.push({ x, tipY, pose, t: now });
    while (this.trail.length && now - this.trail[0]!.t > WINDOW_MS) this.trail.shift();

    if (gesture !== this.current) {
      this.current = gesture;
      this.since = now;
      this.anchor = x;
      this.latched = false;
    }

    if (now < this.cooldownUntil) {
      this.since = now;
      this.anchor = x;
      return { gesture, hold: 0, command: null };
    }

    const fire = (command: NavCommand): InterpretedFrame => {
      this.trail = [];
      this.since = now;
      this.anchor = x;
      this.cooldownUntil = now + COOLDOWN_MS;
      return { gesture, hold: 0, command };
    };

    // Flick: one or two fingers moving down fast, same pose for the whole move.
    if (pose) {
      const samePose = this.trail.filter((sample) => sample.pose === pose);
      const first = samePose[0];
      if (first && samePose.length >= 3 && samePose.length >= this.trail.length * 0.7) {
        const dy = tipY - first.tipY; // image y grows downwards
        const dx = Math.abs(x - first.x);
        if (dy > FLICK_DISTANCE && dy > dx * 1.5) return fire(pose === 'one' ? 'next' : 'prev');
      }
    }

    // Swipe: a fast horizontal sweep of the palm (any shape but a fist).
    const dx = x - this.trail[0]!.x;
    if (gesture !== 'fist' && Math.abs(dx) > SWIPE_DISTANCE) return fire(dx < 0 ? 'next' : 'prev');

    // Hold: the palm must stay near where the hold started.
    if (Math.abs(x - this.anchor) > STILL_RADIUS) {
      this.since = now;
      this.anchor = x;
    }

    const need = HOLD_MS[gesture];
    if (!need || this.latched) return { gesture, hold: 0, command: null };

    const hold = Math.min(1, (now - this.since) / need);
    if (hold >= 1) {
      this.latched = true;
      this.cooldownUntil = now + COOLDOWN_MS;
      return { gesture, hold: 1, command: HOLD_COMMAND[gesture] ?? null };
    }
    return { gesture, hold, command: null };
  }
}
