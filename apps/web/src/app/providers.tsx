import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as React from 'react';
import { HelmetProvider } from 'react-helmet-async';

import { AccessibilityProvider } from '@/app/accessibility-provider';
import { ThemeProvider } from '@/app/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

/**
 * One client for the whole app. Exported so P4/P6/P7 can invalidate or
 * prefetch catalogue entries without creating a second cache.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // The API caches reads for 60s; match that on the client.
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AccessibilityProvider>
          <QueryClientProvider client={queryClient}>
            <TooltipProvider delayDuration={200}>
              {children}
              <Toaster position="top-right" closeButton />
            </TooltipProvider>
          </QueryClientProvider>
        </AccessibilityProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}
