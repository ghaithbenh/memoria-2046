import { ArrowRight, Camera, Hand, Keyboard, ShieldCheck, Wrench } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Container } from '@/components/container';
import { Seo } from '@/components/seo';
import { BeyonderDemo, GestureLoop, type LoopGesture } from '@/features/beyonder/beyonder-glyph';
import '@/features/intro/intro.css';
import '@/features/vision/vision-hud.css';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

const GESTURES: { id: LoopGesture; glyph: string }[] = [
  { id: 'one', glyph: '☝' },
  { id: 'two', glyph: '✌' },
  { id: 'swipe', glyph: '↔' },
  { id: 'thumb', glyph: '👍' },
  { id: 'open', glyph: '✋' },
  { id: 'fist', glyph: '✊' },
];

const TROUBLE = ['refused', 'nothing', 'tooMuch', 'offline'] as const;

function Section({
  id,
  icon,
  title,
  children,
}: {
  id: string;
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-14 sm:mt-20">
      <h2 id={id} className="flex items-center gap-3 font-display text-2xl sm:text-3xl">
        <span className="vh-gold" aria-hidden="true">
          {icon}
        </span>
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** How a visitor talks to the Beyonder: waking it, each gesture, the keyboard, privacy, help. */
export default function BeyonderGuidePage() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();

  return (
    <>
      <Seo title={t('beyonderGuide.seoTitle')} description={t('beyonderGuide.seoDescription')} />

      <div className="vision-hud rounded-none border-x-0 border-t-0">
        <div className="vh-grid" aria-hidden="true" />
        <Container size="wide" className="py-12 sm:py-16">
          {/* Hero ---------------------------------------------------------- */}
          <header className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="vh-mono vh-cyan text-[11px]">{t('beyonderGuide.eyebrow')}</p>
              <h1 className="mt-3 font-display text-4xl leading-tight sm:text-6xl">
                {t('beyonderGuide.title')}
              </h1>
              <p className="vh-ash mt-5 max-w-xl text-lg leading-relaxed">{t('beyonderGuide.lead')}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/timeline" className="vh-btn vh-btn--cyan">
                  {t('beyonderGuide.cta')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="flex justify-center">
              <BeyonderDemo act="how" reduced={reduced} />
            </div>
          </header>

          {/* Start in 3 steps ---------------------------------------------- */}
          <Section id="guide-start" icon={<Camera className="h-6 w-6" />} title={t('beyonderGuide.startTitle')}>
            <ol className="grid gap-4 md:grid-cols-3">
              {(['step1', 'step2', 'step3'] as const).map((key, i) => (
                <li key={key} className="vh-panel p-5">
                  <span className="vh-mono vh-gold text-[11px]">0{i + 1}</span>
                  <h3 className="mt-2 font-display text-xl">{t(`beyonderGuide.${key}Title`)}</h3>
                  <p className="vh-ash mt-2 text-sm leading-relaxed">{t(`beyonderGuide.${key}Body`)}</p>
                </li>
              ))}
            </ol>
          </Section>

          {/* Gestures ------------------------------------------------------ */}
          <Section id="guide-gestures" icon={<Hand className="h-6 w-6" />} title={t('beyonderGuide.gesturesTitle')}>
            <p className="vh-ash max-w-2xl leading-relaxed">{t('beyonderGuide.gesturesLead')}</p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {GESTURES.map(({ id, glyph }) => (
                <li key={id} className="vh-panel flex flex-col p-5">
                  <GestureLoop gesture={id} reduced={reduced} />
                  <h3 className="mt-3 flex items-center gap-2 font-display text-xl">
                    <span aria-hidden="true">{glyph}</span>
                    {t(`beyonderGuide.g.${id}.name`)}
                  </h3>
                  <p className="mt-1 text-sm font-medium">{t(`beyonderGuide.g.${id}.does`)}</p>
                  <p className="vh-ash mt-2 text-sm leading-relaxed">{t(`beyonderGuide.g.${id}.how`)}</p>
                </li>
              ))}
            </ul>
            <p className="vh-panel vh-ash mt-4 p-4 text-sm leading-relaxed">{t('beyonderGuide.tip')}</p>
          </Section>

          {/* Keyboard ------------------------------------------------------ */}
          <Section id="guide-keyboard" icon={<Keyboard className="h-6 w-6" />} title={t('beyonderGuide.keyboardTitle')}>
            <p className="vh-ash max-w-2xl leading-relaxed">{t('beyonderGuide.keyboardLead')}</p>
            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              {(['arrows', 'slider', 'era', 'list'] as const).map((key) => (
                <div key={key} className="vh-panel p-4">
                  <dt className="vh-mono vh-gold text-[11px]">{t(`beyonderGuide.keys.${key}.key`)}</dt>
                  <dd className="mt-1 text-sm leading-relaxed">{t(`beyonderGuide.keys.${key}.does`)}</dd>
                </div>
              ))}
            </dl>
          </Section>

          {/* Privacy ------------------------------------------------------- */}
          <Section id="guide-privacy" icon={<ShieldCheck className="h-6 w-6" />} title={t('beyonderGuide.privacyTitle')}>
            <ul className="grid gap-3 md:grid-cols-2">
              {(['p1', 'p2', 'p3', 'p4'] as const).map((key) => (
                <li key={key} className="vh-panel p-4 text-sm leading-relaxed">
                  {t(`beyonderGuide.privacy.${key}`)}
                </li>
              ))}
            </ul>
          </Section>

          {/* Troubleshooting ----------------------------------------------- */}
          <Section id="guide-help" icon={<Wrench className="h-6 w-6" />} title={t('beyonderGuide.helpTitle')}>
            <div className="flex flex-col gap-3">
              {TROUBLE.map((key) => (
                <details key={key} className="vh-panel px-4 py-1">
                  <summary className="flex min-h-11 cursor-pointer items-center font-medium">
                    {t(`beyonderGuide.help.${key}.q`)}
                  </summary>
                  <p className="vh-ash pb-4 text-sm leading-relaxed">{t(`beyonderGuide.help.${key}.a`)}</p>
                </details>
              ))}
            </div>
          </Section>

          <div className="mt-16 flex flex-wrap items-center gap-4">
            <Link to="/timeline" className="vh-btn vh-btn--cyan">
              {t('beyonderGuide.cta')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </div>
    </>
  );
}
