import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from '../../App';
import { HeadContext } from '../../context/seo/HeadContext';
import { preloadRoute } from './RouteViewService';

/** Draws one address as HTML. Only the build loads this file. */
export async function renderPage(path) {
  await preloadRoute(path);
  let head = null;
  const collect = (next) => {
    head = next;
  };
  const body = renderToString(
    <HeadContext.Provider value={collect}>
      <StaticRouter location={path}>
        <App />
      </StaticRouter>
    </HeadContext.Provider>
  );
  return { body, head };
}
