// Usage: const text = useScramble('SENSOR ONLINE', active, reduceMotion);
import { useEffect, useState } from 'react';

const GLYPHS = '▓▒░█<>/\|#%&@01ΣΔΨ';

/** Reveals `text` left to right behind a band of glitch glyphs. Instant under reduced motion. */
export function useScramble(text: string, active: boolean, reduced: boolean, msPerChar = 28) {
  const [out, setOut] = useState('');

  useEffect(() => {
    if (!active) {
      setOut('');
      return;
    }
    if (reduced) {
      setOut(text);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const revealed = Math.floor((now - t0) / msPerChar);
      let s = text.slice(0, revealed);
      for (let i = revealed; i < Math.min(text.length, revealed + 6); i++) {
        s += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      setOut(s);
      if (revealed < text.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, active, reduced, msPerChar]);

  return out;
}
