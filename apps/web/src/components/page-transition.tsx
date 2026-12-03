// Usage: <PageTransition key={pathname}><Outlet /></PageTransition>
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

import { useReducedMotion } from '@/hooks/use-reduced-motion';

/** Fades and lifts the page in; renders children untouched under reduced motion. */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
