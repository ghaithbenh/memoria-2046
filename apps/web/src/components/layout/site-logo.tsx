import { Link } from 'react-router-dom';

interface SiteLogoProps {
  onNavigate?: () => void;
}

export function SiteLogo({ onNavigate }: SiteLogoProps) {
  return (
    <Link
      to="/"
      onClick={onNavigate}
      className="group flex shrink-0 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <span
        aria-hidden="true"
        className="grid h-9 w-9 place-items-center rounded-md border border-primary/40 bg-primary/10 font-display text-lg text-primary shadow-glow transition-colors group-hover:bg-primary/20"
      >
        M
      </span>
      <span className="flex flex-col leading-none">
        <span className="whitespace-nowrap font-display text-lg tracking-tight">Museum 2046</span>
        <span className="mt-1 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Mémoire &amp; futur
        </span>
      </span>
    </Link>
  );
}
