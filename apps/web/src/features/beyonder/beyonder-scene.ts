// Usage: const scene = new BeyonderScene(container); scene.setExhibits(list); scene.setFocus(3);
//
// Plain three.js (no React) so the render loop never triggers React updates.
// The corridor holds one card per work along a winding 2006 → 2046 path; the
// Beyonder is an abstract luminous entity riding with the camera, whose hand
// is a constellation of 21 points driven by the visitor's real hand.
import type { Era } from '@museum/shared';
import * as THREE from 'three';

import type { Point2 } from '@/features/gestures/gesture-interpreter';

export interface CorridorItem {
  slug: string;
  year: number;
  era: Era;
  imageUrl: string;
}

const GOLD = new THREE.Color('#f2c46d');
const CYAN = new THREE.Color('#5ce1e6');
const BONE = new THREE.Color('#ede6d8');
const SPACING = 7;

/** MediaPipe hand topology: 21 landmarks, 21 bones. */
const HAND_BONES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];

/** An open hand at rest, in normalised image coordinates (y down). */
const REST_POSE: Point2[] = [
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
  [0.44, 0.5, 0.56, 0.62].forEach((x, i) => {
    add(x, 0.64);
    add(x, 0.54);
    if (raised[i]) {
      add(x, 0.46);
      add(x, 0.39);
    } else {
      add(x + 0.01, 0.6);
      add(x + 0.01, 0.64);
    }
  });
  return points;
}

function cardPosition(index: number) {
  return new THREE.Vector3(Math.sin(index * 0.55) * 2.6, Math.cos(index * 0.37) * 0.45, -index * SPACING);
}

function eraColor(era: Era) {
  return era === 'PAST' ? GOLD : CYAN;
}

function glowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function labelTexture(text: string, color: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '500 64px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.fillText(text, 128, 50);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Throws if WebGL is unavailable: callers show the list fallback instead. */
export class BeyonderScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
  private last = performance.now();
  private elapsed = 0;
  private raf = 0;
  private resizeObserver: ResizeObserver;
  private disposables: { dispose: () => void }[] = [];

  private corridor = new THREE.Group();
  private cards: { group: THREE.Group; image: THREE.Mesh; frame: THREE.LineSegments; era: Era }[] = [];
  private dust: THREE.Points;
  private focus = 0;
  private camPos = new THREE.Vector3(0, 0.4, 7);
  private camLook = new THREE.Vector3();
  private lookCurrent = new THREE.Vector3();

  private beyonder = new THREE.Group();
  private core: THREE.LineSegments;
  private heart: THREE.Mesh;
  private halo: THREE.Sprite;
  private rings: THREE.Mesh[] = [];
  private holdRing: THREE.Line;
  private handPoints: THREE.Points;
  private handBones: THREE.LineSegments;
  private handTarget = REST_POSE.map((p) => new THREE.Vector3(p.x, p.y, 0));
  private handCurrent = REST_POSE.map((p) => new THREE.Vector3(p.x, p.y, 0));
  private tracking = false;
  private tint = GOLD.clone();
  private targetTint = GOLD.clone();
  private pulse = 0;
  private lean = 0;
  private reduced = false;
  private baseY = -0.72;

  constructor(private container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    this.scene.fog = new THREE.FogExp2(0x05060a, 0.045);
    this.scene.add(this.corridor);
    this.scene.add(this.camera);

    // Dust drifting through the corridor.
    const dustGeometry = new THREE.BufferGeometry();
    const dustCount = 1400;
    const positions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 2] = 12 - Math.random() * (SPACING * 42 + 24);
    }
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const dustMaterial = new THREE.PointsMaterial({
      color: BONE,
      size: 0.045,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.dust = new THREE.Points(dustGeometry, dustMaterial);
    this.scene.add(this.dust);
    this.disposables.push(dustGeometry, dustMaterial);

    // The Beyonder ------------------------------------------------------------
    const glow = glowTexture();
    this.disposables.push(glow);

    const coreGeometry = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.3, 1));
    const coreMaterial = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.85 });
    this.core = new THREE.LineSegments(coreGeometry, coreMaterial);

    const heartGeometry = new THREE.IcosahedronGeometry(0.12, 2);
    const heartMaterial = new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.95 });
    this.heart = new THREE.Mesh(heartGeometry, heartMaterial);

    const haloMaterial = new THREE.SpriteMaterial({
      map: glow,
      color: GOLD,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.halo = new THREE.Sprite(haloMaterial);
    this.halo.scale.setScalar(1.5);

    const ringGeometry = new THREE.TorusGeometry(0.5, 0.004, 6, 96);
    const ringMaterial = new THREE.MeshBasicMaterial({ color: BONE, transparent: true, opacity: 0.35 });
    for (const tilt of [1.1, -0.6]) {
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.rotation.x = tilt;
      this.rings.push(ring);
    }

    const holdPoints = Array.from({ length: 97 }, (_, i) => {
      const a = Math.PI / 2 - (i / 96) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0);
    });
    const holdGeometry = new THREE.BufferGeometry().setFromPoints(holdPoints);
    const holdMaterial = new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.95 });
    this.holdRing = new THREE.Line(holdGeometry, holdMaterial);
    holdGeometry.setDrawRange(0, 0);

    const handGeometry = new THREE.BufferGeometry();
    handGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(21 * 3), 3));
    const handMaterial = new THREE.PointsMaterial({
      map: glow,
      color: CYAN,
      size: 0.12,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.handPoints = new THREE.Points(handGeometry, handMaterial);

    const boneGeometry = new THREE.BufferGeometry();
    boneGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(HAND_BONES.length * 6), 3));
    const boneMaterial = new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.55 });
    this.handBones = new THREE.LineSegments(boneGeometry, boneMaterial);

    this.beyonder.add(this.halo, this.core, this.heart, ...this.rings, this.holdRing, this.handPoints, this.handBones);
    this.beyonder.position.set(0, -0.72, -2.8);
    this.camera.add(this.beyonder);
    this.disposables.push(
      coreGeometry, coreMaterial, heartGeometry, heartMaterial, haloMaterial, ringGeometry,
      ringMaterial, holdGeometry, holdMaterial, handGeometry, handMaterial, boneGeometry, boneMaterial,
    );

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
    this.camera.position.copy(this.camPos);
    this.loop();
  }

  setExhibits(items: CorridorItem[]) {
    this.corridor.clear();
    this.cards = [];
    const loader = new THREE.TextureLoader();
    const spinePoints: THREE.Vector3[] = [];
    const spineColors: number[] = [];

    items.forEach((item, index) => {
      const position = cardPosition(index);
      const color = eraColor(item.era);
      const group = new THREE.Group();
      group.position.copy(position);
      group.rotation.y = -position.x * 0.08;

      const imageGeometry = new THREE.PlaneGeometry(2.6, 1.7);
      const imageMaterial = new THREE.MeshBasicMaterial({ color: 0x1a1f2e, transparent: true, opacity: 0.35 });
      const image = new THREE.Mesh(imageGeometry, imageMaterial);
      loader.load(item.imageUrl, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        imageMaterial.map = texture;
        imageMaterial.color.set(0xffffff);
        imageMaterial.needsUpdate = true;
        const aspect = texture.image.width / texture.image.height || 1.5;
        image.scale.x = Math.min(1.4, aspect / 1.53);
        this.disposables.push(texture);
      });

      const frameGeometry = new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.8, 1.9));
      const frameMaterial = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.4 });
      const frame = new THREE.LineSegments(frameGeometry, frameMaterial);
      frame.position.z = -0.01;

      const labelMap = labelTexture(String(item.year), `#${color.getHexString()}`);
      const labelMaterial = new THREE.SpriteMaterial({ map: labelMap, transparent: true, depthWrite: false });
      const label = new THREE.Sprite(labelMaterial);
      label.scale.set(1.2, 0.45, 1);
      label.position.y = 1.35;

      group.add(image, frame, label);
      this.corridor.add(group);
      this.cards.push({ group, image, frame, era: item.era });
      this.disposables.push(imageGeometry, imageMaterial, frameGeometry, frameMaterial, labelMap, labelMaterial);

      spinePoints.push(position.clone().add(new THREE.Vector3(0, -1.5, 0)));
      spineColors.push(color.r, color.g, color.b);
    });

    if (spinePoints.length > 1) {
      const curve = new THREE.CatmullRomCurve3(spinePoints);
      const samples = curve.getPoints(spinePoints.length * 12);
      const spineGeometry = new THREE.BufferGeometry().setFromPoints(samples);
      const colors = samples.map((_, i) => {
        const source = Math.min(spinePoints.length - 1, Math.round((i / samples.length) * spinePoints.length));
        return spineColors.slice(source * 3, source * 3 + 3);
      });
      spineGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors.flat(), 3));
      const spineMaterial = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6 });
      this.corridor.add(new THREE.Line(spineGeometry, spineMaterial));

      const nodeGeometry = new THREE.BufferGeometry().setFromPoints(spinePoints);
      nodeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(spineColors, 3));
      const nodeMaterial = new THREE.PointsMaterial({ size: 0.12, vertexColors: true });
      this.corridor.add(new THREE.Points(nodeGeometry, nodeMaterial));
      this.disposables.push(spineGeometry, spineMaterial, nodeGeometry, nodeMaterial);
    }

    this.setFocus(Math.min(this.focus, Math.max(0, items.length - 1)), true);
  }

  setFocus(index: number, instant = false) {
    const direction = Math.sign(index - this.focus);
    this.focus = index;
    const card = this.cards[index];
    if (!card) return;
    this.targetTint.copy(eraColor(card.era));
    this.pulse = 1;
    this.lean = direction * 0.35;
    const target = card.group.position;
    this.camLook.copy(target);
    this.camPos.set(target.x * 0.55, target.y + 0.35, target.z + 6.2);
    if (instant || this.reduced) {
      this.camera.position.copy(this.camPos);
      this.lookCurrent.copy(this.camLook);
    }
  }

  /** Landmarks from MediaPipe (normalised, y down), or null for the rest pose. */
  setHand(landmarks: Point2[] | null) {
    this.tracking = Boolean(landmarks);
    const source = landmarks ?? REST_POSE;
    for (let i = 0; i < 21; i++) {
      const p = source[i]!;
      const target = this.handTarget[i]!;
      if (landmarks) {
        // Mirror so the figure moves like a reflection of the visitor.
        target.set((0.5 - p.x) * 3.2, (0.5 - p.y) * 2.2 + 0.25, -(p.z ?? 0) * 3);
      } else {
        target.set(0.75 + (p.x - 0.5) * 0.9, (0.5 - p.y) * 0.9 + 0.2, 0);
      }
    }
  }

  /** A bright pulse, as if the figure takes a breath. */
  awaken() {
    this.pulse = 1.4;
  }

  setHold(progress: number) {
    (this.holdRing.geometry as THREE.BufferGeometry).setDrawRange(0, Math.round(progress * 97));
  }

  setReduced(reduced: boolean) {
    this.reduced = reduced;
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    this.corridor.clear();
    this.disposables.forEach((item) => item.dispose());
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private resize() {
    const { clientWidth: width, clientHeight: height } = this.container;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.camera.aspect = width / height;
    // Narrow screens: pull back so the focused card still fits.
    this.camera.fov = width < 640 ? 56 : 50;
    // Wide screens: the Beyonder floats beside the focused work, clear of the HUD panels.
    const wide = this.camera.aspect > 1.2;
    this.baseY = wide ? -0.2 : -0.82;
    this.beyonder.position.set(wide ? 1.45 : 0, this.baseY, -2.8);
    this.beyonder.scale.setScalar(wide ? 0.7 : 0.6);
    this.camera.updateProjectionMatrix();
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    if (document.hidden) return;
    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 0.25);
    this.last = now;
    this.elapsed += dt;
    const t = this.elapsed;
    const motion = this.reduced ? 0 : 1;
    const ease = this.reduced ? 1 : 1 - Math.pow(0.02, dt);

    // Camera glides to the focused card.
    this.camera.position.lerp(this.camPos, ease * 0.8);
    this.lookCurrent.lerp(this.camLook, ease * 0.8);
    this.camera.lookAt(this.lookCurrent);

    this.cards.forEach((card, index) => {
      const distance = Math.abs(index - this.focus);
      const focused = distance === 0;
      const scale = focused ? 1.12 : 1;
      card.group.scale.lerp(new THREE.Vector3(scale, scale, scale), ease);
      const frameMaterial = card.frame.material as THREE.LineBasicMaterial;
      frameMaterial.opacity = focused ? 0.95 : Math.max(0.12, 0.45 - distance * 0.08);
      const imageMaterial = card.image.material as THREE.MeshBasicMaterial;
      if (imageMaterial.map) imageMaterial.opacity = focused ? 1 : Math.max(0.15, 0.6 - distance * 0.12);
      if (motion) card.group.position.y = cardPosition(index).y + Math.sin(t * 0.6 + index) * 0.05;
    });

    this.dust.rotation.z = t * 0.01 * motion;

    // The Beyonder breathes, leans when travelling, pulses on arrival.
    this.tint.lerp(this.targetTint, ease * 0.5);
    this.pulse = Math.max(0, this.pulse - dt * 1.6);
    this.lean *= 1 - Math.min(1, dt * 3);
    const breath = 1 + Math.sin(t * 1.8) * 0.04 * motion + this.pulse * 0.25;
    this.core.scale.setScalar(breath);
    this.core.rotation.y += dt * 0.5 * motion;
    this.core.rotation.x += dt * 0.2 * motion;
    this.heart.scale.setScalar(1 + this.pulse * 0.6);
    this.rings[0]!.rotation.z += dt * 0.6 * motion;
    this.rings[1]!.rotation.z -= dt * 0.4 * motion;
    this.beyonder.rotation.z = this.lean * motion;
    this.beyonder.position.y = this.baseY + Math.sin(t * 1.1) * 0.03 * motion;

    (this.core.material as THREE.LineBasicMaterial).color.copy(this.tint);
    (this.heart.material as THREE.MeshBasicMaterial).color.copy(this.tint);
    this.halo.material.color.copy(this.tint);
    this.halo.material.opacity = 0.45 + this.pulse * 0.4;

    // Hand constellation follows its target; idles with a slow drift.
    const handEase = this.tracking ? 1 - Math.pow(0.0005, dt) : ease * 0.4;
    const positions = this.handPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < 21; i++) {
      const target = this.handTarget[i]!;
      const point = this.handCurrent[i]!;
      const drift = this.tracking ? 0 : Math.sin(t * 1.3 + i * 0.4) * 0.015 * motion;
      point.lerp(new THREE.Vector3(target.x, target.y + drift, target.z), handEase);
      positions.setXYZ(i, point.x, point.y, point.z);
    }
    positions.needsUpdate = true;
    const bones = this.handBones.geometry.getAttribute('position') as THREE.BufferAttribute;
    HAND_BONES.forEach(([a, b], i) => {
      const pa = this.handCurrent[a]!;
      const pb = this.handCurrent[b]!;
      bones.setXYZ(i * 2, pa.x, pa.y, pa.z);
      bones.setXYZ(i * 2 + 1, pb.x, pb.y, pb.z);
    });
    bones.needsUpdate = true;
    (this.handBones.material as THREE.LineBasicMaterial).opacity = this.tracking ? 0.7 : 0.3;
    (this.handPoints.material as THREE.PointsMaterial).opacity = this.tracking ? 1 : 0.5;

    this.renderer.render(this.scene, this.camera);
  };
}
