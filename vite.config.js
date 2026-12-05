import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import { assertPublicAuthKeys } from './src/auth/authState.js';
import react from '@vitejs/plugin-react';
import { writeProductionMetadata } from './scripts/generate-site.mjs';
import { TOPIC_ID_ALIASES } from './src/data/catalogRules.js';
import { basecampPwa } from './src/pwa/pwaBuild.mjs';

function basecampMetadata() {
  let config;
  return {
    name: 'basecamp-production-metadata',
    apply: 'build',
    enforce: 'post',
    configResolved(resolved) { config = resolved; },
    writeBundle(options) {
      const source = resolve(config.root, 'src/data/search-index.json');
      const { index } = JSON.parse(readFileSync(source, 'utf8'));
      const outDir = resolve(config.root, options.dir || config.build.outDir);
      const { htmlPages, hasSitemap } = writeProductionMetadata(outDir, index, config.env.VITE_SITE_URL, TOPIC_ID_ALIASES);
      config.logger.info(`C Basecamp: metadata generated for ${htmlPages} HTML pages${hasSitemap ? ' plus sitemap.xml' : ''}.`);
    },
  };
}

export default defineConfig(({ mode }) => {
  assertPublicAuthKeys({ ...loadEnv(mode, process.cwd(), 'VITE_SUPABASE_'), ...process.env });
  return {
    plugins: [react(), basecampMetadata(), basecampPwa()],
    base: '/',
    build: { outDir: 'dist', sourcemap: true },
    server: { port: 3000, open: true },
  };
});
