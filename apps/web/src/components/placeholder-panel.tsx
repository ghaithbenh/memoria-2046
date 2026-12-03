import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

interface PlaceholderPanelProps {
  step: string;
  children: ReactNode;
}

/** Honest placeholder that marks which later prompt will fill the section. */
export function PlaceholderPanel({ step, children }: PlaceholderPanelProps) {
  return (
    <Card className="border-dashed border-border/80 bg-card/40">
      <CardContent className="flex flex-col items-start gap-3 p-6 md:p-8">
        <Badge variant="outline" className="font-mono text-[10px] uppercase tracking-[0.2em]">
          {step}
        </Badge>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{children}</p>
      </CardContent>
    </Card>
  );
}
