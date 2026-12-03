// Usage: <Seo title="À propos" description="…" /> at the top of a page.
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

const SITE_NAME = 'Museum 2046';
const DEFAULT_TITLE = 'Museum 2046 — Le musée des accomplissements humains';
const DEFAULT_DESCRIPTION =
  "Museum 2046 est un musée fictif consacré aux accomplissements de l'humanité, de 2006 à 2046. Une visite nocturne entre mémoire et futur, imaginée pour La Nuit de l'Info 2026.";
const DEFAULT_IMAGE = '/og/museum-2046.png';

function siteOrigin(): string {
  const configured = import.meta.env.VITE_SITE_URL?.replace(/\/+$/, '');
  if (configured) return configured;
  if (typeof window !== 'undefined') return window.location.origin;
  return 'https://museum2046.example';
}

function absoluteUrl(value: string): string {
  if (/^https?:\/\//.test(value)) return value;
  return `${siteOrigin()}${value.startsWith('/') ? value : `/${value}`}`;
}

interface SeoProps {
  /** Page title, without the site suffix. */
  title?: string;
  description?: string;
  /** Path used for the canonical URL and og:url. Defaults to the current route. */
  path?: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
}

/**
 * Per-page document metadata: title, description, canonical URL, Open Graph,
 * Twitter card and robots. Mount one `Seo` per page.
 */
export function Seo({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  image = DEFAULT_IMAGE,
  type = 'website',
  noindex = false,
}: SeoProps) {
  const location = useLocation();
  const fullTitle = title
    ? title.includes(SITE_NAME)
      ? title
      : `${title} — ${SITE_NAME}`
    : DEFAULT_TITLE;
  const canonicalPath = path ?? location.pathname;
  const canonical = absoluteUrl(canonicalPath === '/' ? '/' : canonicalPath);
  const imageUrl = absoluteUrl(image);
  const robots = noindex ? 'noindex, nofollow' : 'index, follow';

  return (
    <Helmet htmlAttributes={{ lang: 'fr' }}>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robots} />
      <link rel="canonical" href={canonical} />

      <meta property="og:locale" content="fr_FR" />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Museum 2046, le musée des accomplissements humains." />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
    </Helmet>
  );
}

export { DEFAULT_DESCRIPTION, DEFAULT_TITLE, SITE_NAME };
