import { Suspense, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import ClickSpark from './components/effects/ClickSpark';
import Layout from './components/layout/Layout';
import RouteFallback from './components/routes/RouteFallback';
import ScrollToTop from './components/routes/ScrollToTop';
import { QuoteProvider } from './context/quotes/QuoteContext';
import { routes } from './services/routes/RouteViewService';

/** On the first commit the built page is already on screen, so no fade. */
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
    <QuoteProvider>
      <ScrollToTop />
      <ClickSpark />
      <Layout>
        {/* Keyed on the path: a shared boundary would keep showing the old page
            during a navigation and never render the placeholder. */}
        <Suspense key={pathname} fallback={<RouteFallback />}>
          {/* Keyed on the path so the page that replaces the placeholder fades in. */}
          <RouteEntrance key={pathname}>
            <Routes>
              {routes.map((route) => (
                <Route key={route.path} path={route.path} element={<route.View />} />
              ))}
            </Routes>
          </RouteEntrance>
        </Suspense>
      </Layout>
    </QuoteProvider>
  );
}
