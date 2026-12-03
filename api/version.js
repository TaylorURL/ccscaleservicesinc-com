/* global process */
// The commit this deployment was built from. Never cached: a cached answer could name a
// build no longer served. The global is declared because the linter is set up for the browser.
export default function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store, max-age=0');
  response.status(200).json({ build: process.env.VERCEL_GIT_COMMIT_SHA || 'dev' });
}
