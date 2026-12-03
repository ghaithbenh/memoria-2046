// Usage: <ThemeToggle /> in the header; reads and toggles ThemeProvider state.
import { Moon, Sun } from 'lucide-react';

import { useTheme } from '@/app/theme-provider';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
  const label = nextTheme === 'dark' ? 'Activer le thème sombre' : 'Activer le thème clair';

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          data-slot="theme-toggle"
          aria-label={label}
          onClick={toggleTheme}
        >
          {resolvedTheme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{nextTheme === 'dark' ? 'Thème sombre' : 'Thème clair'}</TooltipContent>
    </Tooltip>
  );
}
