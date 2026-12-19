import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const PAGES = ['index', 'shop', 'product', 'house', 'journal', 'article', 'visit', 'help', 'checkout', 'privacy', 'terms', '404'];

// Mirror the Vercel routing (clean URLs + rewrites) in `vite dev` and `vite preview`.
function routes() {
  const rewrite = (req, _res, next) => {
    const [path, query = ''] = req.url.split('?');
    const q = query ? `?${query}` : '';
    if (/^\/scents\/[\w-]+\/?$/.test(path)) req.url = `/product.html${q}`;
    else if (/^\/journal\/[\w-]+\/?$/.test(path)) req.url = `/article.html${q}`;
    else if (PAGES.includes(path.slice(1))) req.url = `${path}.html${q}`;
    next();
  };
  return {
    name: 'nocte-routes',
    configureServer(s) { s.middlewares.use(rewrite); },
    configurePreviewServer(s) { s.middlewares.use(rewrite); },
  };
}

export default defineConfig({
  plugins: [routes()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(PAGES.map((p) => [p, resolve(import.meta.dirname, `${p}.html`)])),
    },
    chunkSizeWarningLimit: 700,
  },
});
