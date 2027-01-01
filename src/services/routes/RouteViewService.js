import { createElement, lazy } from 'react';
import { matchPath } from 'react-router-dom';
import HomeView from '../../views/home/HomeView';
import { withBuildRefresh } from './ChunkRecoveryService';

/**
 * A route in its own chunk. Loaded through `preload` before the first render, it draws at
 * once, with no placeholder over the built page; otherwise React loads it when it is opened.
 */
function routeView(loader) {
  const load = withBuildRefresh(loader);
  const LazyView = lazy(load);
  let ReadyView = null;

  function View() {
    return createElement(ReadyView || LazyView);
  }
  const preload = () =>
    load().then((module) => {
      ReadyView = module.default;
    });

  return { View, preload };
}

/** Home is in the main bundle; every other route is its own chunk. */
export const routes = [
  { path: '/', View: HomeView, preload: () => Promise.resolve() },
  { path: '/services', ...routeView(() => import('../../views/services/ServicesView')) },
  { path: '/parts', ...routeView(() => import('../../views/parts/PartsView')) },
  { path: '/parts/:slug', ...routeView(() => import('../../views/parts/PartDetailView')) },
  { path: '/quote', ...routeView(() => import('../../views/quotes/QuoteRequestView')) },
  { path: '/about', ...routeView(() => import('../../views/companies/AboutView')) },
  { path: '/contact', ...routeView(() => import('../../views/companies/ContactView')) },
  { path: '/privacy', ...routeView(() => import('../../views/legal/PrivacyView')) },
  { path: '/terms', ...routeView(() => import('../../views/legal/TermsView')) },
  { path: '*', ...routeView(() => import('../../views/errors/NotFoundView')) },
];

/** Call before the first render only: later, it would remount a page already on screen. */
export function preloadRoute(pathname) {
  return routes.find((route) => matchPath(route.path, pathname)).preload();
}
