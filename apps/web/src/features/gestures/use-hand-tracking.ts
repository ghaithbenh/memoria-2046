// Usage: const hand = useHandTracking({ enabled, onFrame, onCommand });
import type { GestureRecognizer, NormalizedLandmark } from '@mediapipe/tasks-vision';
import { useEffect, useRef, useState } from 'react';

import { GestureInterpreter, type HandGesture, type NavCommand } from './gesture-interpreter';

export type TrackingStatus = 'off' | 'loading' | 'active' | 'denied' | 'unavailable' | 'error';

// Pinned to the installed package version so the wasm matches the JS.
const WASM_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';

let recognizerPromise: Promise<GestureRecognizer> | null = null;

/** Loads the model once per page session (≈8 MB); GPU first, CPU as a fallback. */
function loadRecognizer() {
  recognizerPromise ??= (async () => {
    const { FilesetResolver, GestureRecognizer } = await import('@mediapipe/tasks-vision');
    const files = await FilesetResolver.forVisionTasks(WASM_BASE);
    const create = (delegate: 'GPU' | 'CPU') =>
      GestureRecognizer.createFromOptions(files, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate },
        runningMode: 'VIDEO',
        numHands: 1,
      });
    try {
      return await create('GPU');
    } catch {
      return create('CPU');
    }
  })().catch((error) => {
    recognizerPromise = null; // allow a retry
    throw error;
  });
  return recognizerPromise;
}

interface Options {
  enabled: boolean;
  /** Called on every analysed frame with the 21 hand landmarks, or null. Not a React update. */
  onFrame: (landmarks: NormalizedLandmark[] | null, hold: number) => void;
  onCommand: (command: NavCommand) => void;
}

/**
 * Reads the webcam off-screen and turns the hand into commands. The video is
 * never attached to the DOM and no frame leaves the device.
 */
export function useHandTracking({ enabled, onFrame, onCommand }: Options) {
  const [status, setStatus] = useState<TrackingStatus>('off');
  const [gesture, setGesture] = useState<HandGesture>('none');
  const [hold, setHold] = useState(0);
  const callbacks = useRef({ onFrame, onCommand });
  callbacks.current = { onFrame, onCommand };

  useEffect(() => {
    if (!enabled) {
      setStatus('off');
      setGesture('none');
      setHold(0);
      return;
    }

    let cancelled = false;
    let raf = 0;
    let stream: MediaStream | null = null;
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    const interpreter = new GestureInterpreter();

    const run = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('unavailable');
        return;
      }
      setStatus('loading');
      try {
        // Sequential so a model failure can never leave an orphan stream running.
        const media = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        stream = media;
        if (cancelled) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        const recognizer = await loadRecognizer();
        if (cancelled) return;
        video.srcObject = media;
        await video.play();
        if (cancelled) return;
        setStatus('active');

        let lastVideoTime = -1;
        let lastUi = 0;
        const loop = () => {
          raf = requestAnimationFrame(loop);
          if (video.readyState < 2 || video.currentTime === lastVideoTime) return;
          lastVideoTime = video.currentTime;
          const now = performance.now();
          const result = recognizer.recognizeForVideo(video, now);
          const landmarks = result.landmarks[0] ?? null;
          const name = result.gestures[0]?.[0]?.categoryName ?? 'None';
          const frame = interpreter.update(landmarks, name, now);
          callbacks.current.onFrame(landmarks, frame.hold);
          if (frame.command) callbacks.current.onCommand(frame.command);
          if (now - lastUi > 100 || frame.command) {
            lastUi = now;
            setGesture(frame.gesture);
            setHold(frame.hold);
          }
        };
        loop();
      } catch (error) {
        stream?.getTracks().forEach((track) => track.stop());
        if (cancelled) return;
        const name = error instanceof DOMException ? error.name : '';
        if (name === 'NotAllowedError' || name === 'SecurityError') setStatus('denied');
        else if (name === 'NotFoundError' || name === 'OverconstrainedError') setStatus('unavailable');
        else setStatus('error');
      }
    };
    void run();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
      callbacks.current.onFrame(null, 0);
    };
  }, [enabled]);

  return { status, gesture, hold };
}
