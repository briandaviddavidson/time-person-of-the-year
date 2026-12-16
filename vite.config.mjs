import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { seoPlugin } from './seo.mjs';

const people = JSON.parse(readFileSync(new URL('./src/data/people.json', import.meta.url), 'utf8'));

// The app is served from briandaviddavidson.com/time/. The website's build
// script clones this repo, runs `yarn build`, and publishes `build/`, so the
// output directory stays `build`. PUBLIC_URL overrides the base if set.
const base = process.env.PUBLIC_URL ? `${process.env.PUBLIC_URL.replace(/\/$/, '')}/` : '/time/';

export default defineConfig({
  base,
  plugins: [react(), seoPlugin(people)],
  server: { port: 3000, open: false },
  build: { outDir: 'build', emptyOutDir: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
