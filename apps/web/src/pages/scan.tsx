import type { VisionMatch } from '@museum/shared';
import { Aperture, Camera, ImageUp, Power, RotateCcw, Search } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Container } from '@/components/container';
import { Seo } from '@/components/seo';
import { matchImage } from '@/features/vision/match-image';
import { useCamera, type CameraStatus } from '@/features/vision/use-camera';
import { useScramble } from '@/features/vision/use-scramble';
import '@/features/vision/vision-hud.css';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

type Phase = 'standby' | 'live' | 'analyzing' | 'results' | 'offline';

interface LogEntry {
  id: number;
  at: string;
  key: string;
  count?: number;
}

const LED_TONE: Record<Phase, 'gold' | 'cyan' | 'ember'> = {
  standby: 'gold',
  live: 'cyan',
  analyzing: 'cyan',
  results: 'gold',
  offline: 'ember',
};

const CAMERA_ERRORS: Partial<Record<CameraStatus, string>> = {
  denied: 'scan.denied',
  unavailable: 'scan.unavailable',
  error: 'scan.cameraError',
};

function stamp() {
  return new Date().toLocaleTimeString('fr-FR', { hour12: false });
}

function percent(score: number) {
  return Math.round(Math.max(0, Math.min(1, score > 1 ? score / 100 : score)) * 100);
}

/** One HUD line typed out with glitch glyphs; screen readers get the plain text. */
function ScrambleLine({
  text,
  delay = 0,
  className = '',
  reduced,
}: {
  text: string;
  delay?: number;
  className?: string;
  reduced: boolean;
}) {
  const [active, setActive] = useState(reduced || delay === 0);
  useEffect(() => {
    if (reduced || delay === 0) return setActive(true);
    const timer = window.setTimeout(() => setActive(true), delay);
    return () => window.clearTimeout(timer);
  }, [delay, reduced]);
  const shown = useScramble(text, active, reduced);

  return (
    <p className={`vh-mono vh-boot-line ${className}`}>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{text}</span>
    </p>
  );
}

function useClock() {
  const [now, setNow] = useState(stamp);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(stamp()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

export default function ScanPage() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const camera = useCamera();
  const clock = useClock();

  const [phase, setPhase] = useState<Phase>('standby');
  const [frameUrl, setFrameUrl] = useState<string | null>(null);
  const [matches, setMatches] = useState<VisionMatch[]>([]);
  const [announcement, setAnnouncement] = useState('');
  const [resolution, setResolution] = useState<string | null>(null);
  const [log, setLog] = useState<LogEntry[]>(() => [{ id: 0, at: stamp(), key: 'scan.logReady' }]);

  const fileRef = useRef<HTMLInputElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);
  const captureRef = useRef<HTMLButtonElement>(null);
  const outcomeRef = useRef<HTMLHeadingElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const logId = useRef(1);

  const pushLog = useCallback((key: string, count?: number) => {
    setLog((entries) => [...entries.slice(-5), { id: logId.current++, at: stamp(), key, count }]);
  }, []);

  // Follow the camera: go live when the stream starts, fall back when it stops.
  useEffect(() => {
    if (camera.status === 'active') {
      setPhase('live');
      pushLog('scan.logCamera');
      setAnnouncement(t('scan.liveHint'));
      window.requestAnimationFrame(() => captureRef.current?.focus());
      return;
    }
    setPhase((current) => (current === 'live' ? 'standby' : current));
    const error = CAMERA_ERRORS[camera.status];
    if (error) {
      pushLog('scan.logOffline');
      setAnnouncement(t(error));
    }
    // `t` is stable per language; only camera transitions should log.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera.status, pushLog]);

  // Escape switches the sensor off while live.
  useEffect(() => {
    if (phase !== 'live') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        camera.stop();
        pushLog('scan.logStopped');
        window.requestAnimationFrame(() => startRef.current?.focus());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, camera, pushLog]);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    if (!frameUrl) return;
    return () => URL.revokeObjectURL(frameUrl);
  }, [frameUrl]);

  useEffect(() => {
    if (phase === 'results' || phase === 'offline') {
      window.requestAnimationFrame(() => outcomeRef.current?.focus());
    }
  }, [phase]);

  const analyse = useCallback(
    async (image: Blob) => {
      camera.stop();
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setFrameUrl(URL.createObjectURL(image));
      setMatches([]);
      setPhase('analyzing');
      setAnnouncement(t('scan.analyzing'));
      pushLog('scan.logCapture');
      pushLog('scan.logSent');

      // Let the analysis sequence play for a moment, even on a fast answer.
      const pause = new Promise((resolve) => window.setTimeout(resolve, reduced ? 0 : 1600));
      const [result] = await Promise.allSettled([matchImage(image, controller.signal), pause]);
      if (controller.signal.aborted) return;

      if (result.status === 'fulfilled' && !result.value.fallback) {
        const top = result.value.matches.slice(0, 3);
        setMatches(top);
        setPhase('results');
        pushLog('scan.logResult', top.length);
        setAnnouncement(
          top.length ? t('scan.resultsCount', { count: top.length }) : t('scan.noMatch'),
        );
        return;
      }
      setPhase('offline');
      pushLog('scan.logOffline');
      setAnnouncement(`${t('scan.offlineTitle')}. ${t('scan.offlineBody')}`);
    },
    [camera, pushLog, reduced, t],
  );

  const onCapture = async () => {
    const image = await camera.capture();
    if (image) void analyse(image);
  };

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file && file.type.startsWith('image/')) void analyse(file);
  };

  const onStop = () => {
    camera.stop();
    pushLog('scan.logStopped');
    window.requestAnimationFrame(() => startRef.current?.focus());
  };

  const reset = () => {
    abortRef.current?.abort();
    setMatches([]);
    setFrameUrl(null);
    setPhase('standby');
    setAnnouncement('');
    window.requestAnimationFrame(() => startRef.current?.focus());
  };

  const cameraError = CAMERA_ERRORS[camera.status];
  const requesting = camera.status === 'requesting';
  const showFrame = frameUrl && phase !== 'standby' && phase !== 'live';

  return (
    <>
      <Seo title={t('scan.seoTitle')} description={t('scan.seoDescription')} />
      <Container size="wide" className="py-8 sm:py-12">
        <section className="vision-hud px-4 py-6 sm:px-8 sm:py-10" aria-labelledby="scan-title">
          <div className="vh-grid" aria-hidden="true" />

          {/* Header ----------------------------------------------------------- */}
          <header className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="vh-mono vh-gold text-[11px]">{t('scan.unit')}</p>
              <h1 id="scan-title" className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
                {t('scan.title')}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[color:var(--vh-ash)] sm:text-lg">
                {t('scan.lead')}
              </p>
            </div>
            <dl className="vh-mono grid grid-cols-2 gap-x-6 gap-y-2 text-[11px]">
              <dt className="vh-ash">{t('scan.status')}</dt>
              <dd className="flex items-center gap-2">
                <span className="vh-led" data-tone={LED_TONE[phase]} aria-hidden="true" />
                {t(`scan.phase.${phase}`)}
              </dd>
              <dt className="vh-ash">{t('scan.epoch')}</dt>
              <dd>2006 → 2046</dd>
              <dt className="vh-ash">{t('scan.clock')}</dt>
              <dd aria-hidden="true">{clock}</dd>
            </dl>
          </header>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            {/* Viewport ------------------------------------------------------- */}
            <div>
              <div className={`vh-viewport ${phase === 'live' ? 'vh-live' : ''}`}>
                <video
                  ref={camera.videoRef}
                  className="vh-media"
                  hidden={phase !== 'live'}
                  muted
                  playsInline
                  aria-label={t('scan.liveLabel')}
                  onLoadedMetadata={(event) => {
                    const video = event.currentTarget;
                    setResolution(`${video.videoWidth}×${video.videoHeight}`);
                  }}
                />
                {showFrame ? (
                  <img
                    src={frameUrl}
                    alt={t('scan.capturedAlt')}
                    className={`vh-media ${phase === 'analyzing' ? 'vh-frozen' : 'vh-dim'}`}
                  />
                ) : null}

                <div className="vh-scanlines" aria-hidden="true" />
                <div className="vh-vignette" aria-hidden="true" />
                <span className="vh-corner tl" aria-hidden="true" />
                <span className="vh-corner tr" aria-hidden="true" />
                <span className="vh-corner bl" aria-hidden="true" />
                <span className="vh-corner br" aria-hidden="true" />

                {phase === 'live' ? (
                  <>
                    <svg className="vh-reticle" viewBox="0 0 100 100" aria-hidden="true">
                      <g className="vh-spin">
                        <circle cx="50" cy="50" r="46" strokeWidth="0.6" strokeDasharray="4 6" />
                      </g>
                      <circle cx="50" cy="50" r="30" strokeWidth="0.8" opacity="0.7" />
                      <line x1="50" y1="12" x2="50" y2="28" strokeWidth="0.8" />
                      <line x1="50" y1="72" x2="50" y2="88" strokeWidth="0.8" />
                      <line x1="12" y1="50" x2="28" y2="50" strokeWidth="0.8" />
                      <line x1="72" y1="50" x2="88" y2="50" strokeWidth="0.8" />
                    </svg>
                    <div className="vh-sweep" aria-hidden="true" />
                    <p className="vh-mono vh-cyan absolute left-5 top-5 text-[10px] sm:left-12 sm:top-6">
                      ● {t('scan.rec')} {resolution ? `· ${resolution}` : ''}
                    </p>
                  </>
                ) : null}

                {phase === 'standby' ? (
                  <div className="vh-overlay">
                    <ScrambleLine reduced={reduced} text={t('scan.boot1')} className="vh-ash" />
                    <ScrambleLine reduced={reduced} text={t('scan.boot2')} delay={700} className="vh-ash" />
                    <ScrambleLine reduced={reduced} text={t('scan.boot3')} delay={1500} className="vh-alert" />
                    {requesting ? (
                      <p className="vh-mono vh-gold text-xs" role="status">
                        {t('scan.requesting')}
                      </p>
                    ) : null}
                    {cameraError ? (
                      <p className="vh-danger max-w-md text-sm leading-relaxed">{t(cameraError)}</p>
                    ) : null}
                  </div>
                ) : null}

                {phase === 'analyzing' ? (
                  <>
                    <div className="vh-sweep vh-sweep--gold" aria-hidden="true" />
                    <div className="vh-overlay items-center text-center">
                      <svg className="vh-ring" viewBox="0 0 64 64" aria-hidden="true">
                        <circle cx="32" cy="32" r="28" stroke="rgba(237,230,216,.15)" />
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke="var(--vh-gold)"
                          strokeDasharray="44 132"
                          strokeLinecap="round"
                        />
                      </svg>
                      <ScrambleLine reduced={reduced} text={t('scan.analyzing')} className="vh-gold" />
                    </div>
                  </>
                ) : null}

                {phase === 'offline' ? (
                  <div className="vh-overlay">
                    <p className="vh-mono vh-danger text-[11px]" aria-hidden="true">
                      ERR · 0x2046
                    </p>
                    <h2
                      ref={outcomeRef}
                      tabIndex={-1}
                      className="vh-mono vh-alert text-sm sm:text-base"
                    >
                      {t('scan.offlineTitle')}
                    </h2>
                    <p className="max-w-md text-sm leading-relaxed">{t('scan.offlineBody')}</p>
                  </div>
                ) : null}
              </div>

              {/* Controls --------------------------------------------------- */}
              <div className="mt-4 flex flex-wrap gap-3">
                {phase === 'standby' ? (
                  <>
                    <button
                      ref={startRef}
                      type="button"
                      className="vh-btn vh-btn--cyan"
                      onClick={() => void camera.start()}
                      disabled={requesting}
                    >
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      {t('scan.startCamera')}
                    </button>
                    <button
                      type="button"
                      className="vh-btn"
                      onClick={() => fileRef.current?.click()}
                    >
                      <ImageUp className="h-4 w-4" aria-hidden="true" />
                      {t('scan.upload')}
                    </button>
                  </>
                ) : null}

                {phase === 'live' ? (
                  <>
                    <button
                      ref={captureRef}
                      type="button"
                      className="vh-btn vh-btn--cyan"
                      onClick={() => void onCapture()}
                    >
                      <Aperture className="h-4 w-4" aria-hidden="true" />
                      {t('scan.capture')}
                    </button>
                    <button type="button" className="vh-btn vh-btn--ghost" onClick={onStop}>
                      <Power className="h-4 w-4" aria-hidden="true" />
                      {t('scan.stop')}
                    </button>
                  </>
                ) : null}

                {phase === 'analyzing' ? (
                  <button type="button" className="vh-btn vh-btn--ghost" onClick={reset}>
                    {t('scan.cancel')}
                  </button>
                ) : null}

                {phase === 'results' || phase === 'offline' ? (
                  <>
                    <button type="button" className="vh-btn" onClick={reset}>
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      {t('scan.retry')}
                    </button>
                    {phase === 'offline' ? (
                      <Link to="/search" className="vh-btn vh-btn--cyan">
                        <Search className="h-4 w-4" aria-hidden="true" />
                        {t('scan.offlineSearch')}
                      </Link>
                    ) : null}
                  </>
                ) : null}

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden="true"
                  onChange={onFile}
                />
              </div>
              <p className="vh-ash mt-3 text-sm leading-relaxed">
                {phase === 'live' ? t('scan.liveHint') : t('scan.privacy')}
              </p>
            </div>

            {/* Side panel ------------------------------------------------------ */}
            <section className="flex flex-col gap-6" aria-label={t('scan.panelLabel')}>
              {phase === 'results' ? (
                <div className="vh-panel p-4">
                  <h2
                    ref={outcomeRef}
                    tabIndex={-1}
                    className="vh-mono vh-gold text-[11px]"
                  >
                    {t('scan.resultsTitle')}
                  </h2>
                  {matches.length ? (
                    <ol className="mt-4 flex flex-col gap-3">
                      {matches.map(({ exhibit, score }) => (
                        <li key={exhibit.slug}>
                          <Link to={`/exhibits/${exhibit.slug}`} className="vh-match">
                            <img src={exhibit.imageUrl} alt="" loading="lazy" />
                            <span className="flex min-w-0 flex-col gap-1.5">
                              <span
                                className={`vh-era ${exhibit.era === 'PAST' ? 'vh-era--past' : 'vh-era--future'}`}
                              >
                                {t(exhibit.era === 'PAST' ? 'era.past' : 'era.future')} · {exhibit.year}
                              </span>
                              <span className="font-display text-base leading-snug">
                                {exhibit.title}
                              </span>
                              <span className="vh-mono vh-ash text-[10px]">
                                {t('scan.match', { score: percent(score) })}
                              </span>
                              <span className="vh-bar" aria-hidden="true">
                                <span style={{ width: `${percent(score)}%` }} />
                              </span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mt-3 text-sm leading-relaxed">{t('scan.noMatch')}</p>
                  )}
                </div>
              ) : null}

              <div className="vh-panel p-4">
                <h2 className="vh-mono vh-ash text-[11px]">{t('scan.logTitle')}</h2>
                <ol className="vh-mono mt-3 flex flex-col gap-2 text-[10px] leading-relaxed">
                  {log.map((entry) => (
                    <li key={entry.id} className="flex gap-3">
                      <span className="vh-ash shrink-0">{entry.at}</span>
                      <span>&gt; {t(entry.key, { count: entry.count ?? 0 })}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>

          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {announcement}
          </p>
        </section>
      </Container>
    </>
  );
}
