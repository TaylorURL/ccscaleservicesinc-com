import { Suspense, lazy, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import ClickSpark from './components/app/ClickSpark';
import Layout from './components/layout/Layout';
import RouteFallback from './components/app/RouteFallback';
import ScrollToTop from './components/app/ScrollToTop';
import { QuoteProviderContext } from './context/quotes/QuoteProviderContext';
import HomeView from './views/home/HomeView';
import { withBuildRefresh } from './services/routes/ChunkRecoveryService';

/**
 * Every route but home is its own chunk. Home loads eagerly because a fallback
 * on first render would shift the layout of the page most visitors land on.
 */
const ServicesView = lazy(withBuildRefresh(() => import('./views/services/ServicesView')));
const PartsView = lazy(withBuildRefresh(() => import('./views/parts/PartsView')));
const PartDetailView = lazy(withBuildRefresh(() => import('./views/parts/PartDetailView')));
const QuoteRequestView = lazy(withBuildRefresh(() => import('./views/quotes/QuoteRequestView')));
const AboutView = lazy(withBuildRefresh(() => import('./views/company/AboutView')));
const ContactView = lazy(withBuildRefresh(() => import('./views/company/ContactView')));
const PrivacyView = lazy(withBuildRefresh(() => import('./views/legal/PrivacyView')));
const TermsView = lazy(withBuildRefresh(() => import('./views/legal/TermsView')));
const NotFoundView = lazy(withBuildRefresh(() => import('./views/errors/NotFoundView')));

/** On the first commit the shell in index.html is already on screen, so no fade. */
let committed = false;

/**
 * Fades in a page that replaces something on screen. The choice is made at
 * mount: adding the class later replays the animation mid-read.
 */
function RouteEntrance({ children }) {
  const [entering] = useState(() => committed);
  return <div className={entering ? 'fade-in' : undefined}>{children}</div>;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    committed = true;
  }, []);

  return (
    <QuoteProviderContext>
      <ScrollToTop />
      <ClickSpark />
      <Layout>
        {/* Keyed on the path: a shared boundary would keep showing the old page
            during a navigation and never render the placeholder. */}
        <Suspense key={pathname} fallback={<RouteFallback />}>
          {/* Keyed on the path so the page that replaces the placeholder fades in. */}
          <RouteEntrance key={pathname}>
            <Routes>
              <Route path="/" element={<HomeView />} />
              <Route path="/services" element={<ServicesView />} />
              <Route path="/parts" element={<PartsView />} />
              <Route path="/parts/:slug" element={<PartDetailView />} />
              <Route path="/quote" element={<QuoteRequestView />} />
              <Route path="/about" element={<AboutView />} />
              <Route path="/contact" element={<ContactView />} />
              <Route path="/privacy" element={<PrivacyView />} />
              <Route path="/terms" element={<TermsView />} />
              <Route path="*" element={<NotFoundView />} />
            </Routes>
          </RouteEntrance>
        </Suspense>
      </Layout>
    </QuoteProviderContext>
  );
}
