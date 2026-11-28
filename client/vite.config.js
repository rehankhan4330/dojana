import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** robots.txt (absolute Sitemap URL needs the site URL at build time). */
function robotsTxt(siteUrl) {
  const base = (siteUrl || '').replace(/\/$/, '');
  return {
    name: 'dojana-robots',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /admin\n${base ? `\nSitemap: ${base}/sitemap.xml\n` : ''}`,
      });
    },
  };
}

/** Preloads the display font (hero H1) so the letter-drop headline does not reflow. */
function preloadDisplayFont() {
  return {
    name: 'dojana-preload-font',
    apply: 'build',
    transformIndexHtml(html, ctx) {
      const font = Object.keys(ctx.bundle || {}).find((f) => /bricolage-grotesque-latin-800-normal.*\.woff2$/.test(f));
      if (!font) return html;
      return [
        { tag: 'link', attrs: { rel: 'preload', href: `/${font}`, as: 'font', type: 'font/woff2', crossorigin: '' }, injectTo: 'head-prepend' },
      ];
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = env.VITE_SITE_URL || process.env.URL || '';
  const apiTarget = env.VITE_DEV_API_TARGET || 'http://localhost:4000';

  return {
    plugins: [react(), tailwindcss(), robotsTxt(siteUrl), preloadDisplayFont()],
    define: {
      __SITE_URL__: JSON.stringify(siteUrl.replace(/\/$/, '')),
    },
    server: {
      port: 5173,
      proxy: {
        '/api': { target: apiTarget, changeOrigin: false },
        '/sitemap.xml': { target: apiTarget, changeOrigin: false },
      },
    },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      chunkSizeWarningLimit: 900,
      // No manual chunk groups: three / @react-three are only reachable through the
      // React.lazy(() => import('./SofaCanvas.jsx')) boundary, so the bundler keeps them in
      // lazy chunks automatically. (Manual groups pulled react into the 3D chunk and broke
      // module init order.) QA checks dist/index.html never preloads them.
    },
  };
});
