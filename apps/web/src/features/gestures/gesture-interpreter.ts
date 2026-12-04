// Usage: const out = interpreter.update(landmarks, 'Open_Palm', performance.now());
//
// Turns raw MediaPipe frames into museum commands. Pure logic (no camera, no
// DOM) so it can be exercised with synthetic frames.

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
const HOLD_MS: Partial<Record<HandGesture, number>> = { open: 900, victory: 650, fist: 750 };
const HOLD_COMMAND: Partial<Record<HandGesture, NavCommand>> = {
  open: 'open',
  victory: 'switchEra',
  fist: 'sleep',
};

const SWIPE_WINDOW_MS = 380;
const SWIPE_DISTANCE = 0.2; // fraction of the frame width
const STILL_RADIUS = 0.05; // how far the palm may wander while a hold charges
const COOLDOWN_MS = 700;
const PALM = [0, 5, 9, 13, 17];

export class GestureInterpreter {
  private trail: { x: number; t: number }[] = [];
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

    const gesture = NAMES[categoryName] ?? 'none';
    // Mirror x so "move your hand left" means left on screen.
    const x = 1 - PALM.reduce((sum, i) => sum + landmarks[i]!.x, 0) / PALM.length;

    this.trail.push({ x, t: now });
    while (this.trail.length && now - this.trail[0]!.t > SWIPE_WINDOW_MS) this.trail.shift();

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

    // Swipe: a fast horizontal sweep of the palm (any shape but a fist).
    const dx = x - this.trail[0]!.x;
    if (gesture !== 'fist' && Math.abs(dx) > SWIPE_DISTANCE) {
      this.trail = [];
      this.since = now;
      this.anchor = x;
      this.cooldownUntil = now + COOLDOWN_MS;
      return { gesture, hold: 0, command: dx < 0 ? 'next' : 'prev' };
    }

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
