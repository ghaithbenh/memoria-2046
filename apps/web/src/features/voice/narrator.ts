// Usage: await speak('Je suis le Beyonder.', 'fr', controller.signal);
//
// The Beyonder's voice: the browser's own speech synthesis (Web Speech API).
// No audio files, works offline on most systems, follows the site language.
// The captions on screen are the same words, so nothing depends on sound.

const VOICE_KEY = 'museum:voice';

export function canSpeak() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function voicePreference() {
  try {
    return window.localStorage.getItem(VOICE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setVoicePreference(on: boolean) {
  try {
    window.localStorage.setItem(VOICE_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

/** Prefer natural/neural voices, then any voice of the right language. */
function pickVoice(lang: string) {
  const voices = window.speechSynthesis.getVoices();
  const base = lang.slice(0, 2).toLowerCase();
  const matching = voices.filter((voice) => voice.lang.toLowerCase().startsWith(base));
  const score = (voice: SpeechSynthesisVoice) =>
    (/natural|neural|online/i.test(voice.name) ? 4 : 0) +
    (/google|microsoft/i.test(voice.name) ? 2 : 0) +
    (voice.lang.toLowerCase() === (base === 'fr' ? 'fr-fr' : 'en-gb') ? 1 : 0);
  return matching.sort((a, b) => score(b) - score(a))[0] ?? null;
}

/** Voices load asynchronously in Chrome; wait briefly for them. */
function voicesReady() {
  if (window.speechSynthesis.getVoices().length) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const done = () => {
      window.speechSynthesis.removeEventListener('voiceschanged', done);
      resolve();
    };
    window.speechSynthesis.addEventListener('voiceschanged', done);
    window.setTimeout(done, 1200);
  });
}

/** Symbols in captions (☝ ✌ ✋ 👍 ✊ ← →) are for the eye, not the ear. */
function forSpeech(text: string) {
  return text
    .replace(/[←-⇿☀-➿\u{1F300}-\u{1FAFF}️]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export type SpeakResult = 'spoken' | 'blocked' | 'unavailable' | 'cancelled';

/**
 * Speaks one line in the Beyonder's voice (a little low, a little slow).
 * Always resolves: on end, on error, on abort, or after a safety timeout
 * (some browsers never fire `end`).
 */
export async function speak(text: string, lang: string, signal?: AbortSignal): Promise<SpeakResult> {
  if (!canSpeak()) return 'unavailable';
  const line = forSpeech(text);
  if (!line || signal?.aborted) return 'cancelled';
  await voicesReady();
  if (signal?.aborted) return 'cancelled';

  return new Promise<SpeakResult>((resolve) => {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(line);
    utterance.lang = lang.startsWith('fr') ? 'fr-FR' : 'en-GB';
    const voice = pickVoice(utterance.lang);
    if (voice) utterance.voice = voice;
    utterance.pitch = 0.78;
    utterance.rate = 0.94;

    let settled = false;
    const settle = (result: SpeakResult) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(safety);
      signal?.removeEventListener('abort', onAbort);
      resolve(result);
    };
    const onAbort = () => {
      synth.cancel();
      settle('cancelled');
    };
    const safety = window.setTimeout(() => settle('spoken'), 2500 + line.length * 110);

    utterance.onend = () => settle('spoken');
    utterance.onerror = (event) =>
      settle(event.error === 'not-allowed' ? 'blocked' : event.error === 'interrupted' || event.error === 'canceled' ? 'cancelled' : 'unavailable');
    signal?.addEventListener('abort', onAbort);

    synth.cancel(); // never queue behind an older line
    synth.speak(utterance);
  });
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}
