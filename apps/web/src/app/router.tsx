import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';

import { RootLayout } from '@/app/layout';
import { RouteErrorPage } from '@/components/route-error-page';
import { RouteFallback } from '@/components/route-fallback';

// Every page is its own chunk, loaded on first visit.
const HomePage = lazy(() => import('@/pages/home'));
const TimelinePage = lazy(() => import('@/pages/timeline'));
const BeyonderGuidePage = lazy(() => import('@/pages/beyonder-guide'));
const RoomPage = lazy(() => import('@/pages/room'));
const ExhibitPage = lazy(() => import('@/pages/exhibit'));
const ToursPage = lazy(() => import('@/pages/tours'));
const TourPage = lazy(() => import('@/pages/tour'));
const SearchPage = lazy(() => import('@/pages/search'));
const ScanPage = lazy(() => import('@/pages/scan'));
const CollectionPage = lazy(() => import('@/pages/collection'));
const AboutPage = lazy(() => import('@/pages/about'));
const DocAgentPage = lazy(() => import('@/pages/docagent'));
const NotFoundPage = lazy(() => import('@/pages/not-found'));

function withSuspense(element: ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{element}</Suspense>;
}

// Dev-only component gallery. The dynamic import lives behind import.meta.env.DEV,
// so it is stripped from the production bundle instead of shipped as a dead chunk.
const devRoutes: RouteObject[] = [];
if (import.meta.env.DEV) {
  const DevComponentsPage = lazy(() => import('@/pages/dev-components'));
  devRoutes.push({ path: 'dev/components', element: withSuspense(<DevComponentsPage />) });
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: withSuspense(<HomePage />) },
      { path: 'timeline', element: withSuspense(<TimelinePage />) },
      { path: 'beyonder', element: withSuspense(<BeyonderGuidePage />) },
      { path: 'rooms/:slug', element: withSuspense(<RoomPage />) },
      { path: 'exhibits/:slug', element: withSuspense(<ExhibitPage />) },
      { path: 'tours', element: withSuspense(<ToursPage />) },
      { path: 'tours/:slug', element: withSuspense(<TourPage />) },
      { path: 'search', element: withSuspense(<SearchPage />) },
      { path: 'scan', element: withSuspense(<ScanPage />) },
      { path: 'collection', element: withSuspense(<CollectionPage />) },
      { path: 'about', element: withSuspense(<AboutPage />) },
      { path: 'atelier', element: withSuspense(<DocAgentPage />) },
      ...devRoutes,
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
]);
