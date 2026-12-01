/*
 * Astro configuration for Rollcall: static output for GitHub Pages at rollcall.dawidolko.pl
 * with Vue 3 interactive islands and explicit trailing-slash URLs.
 */
import vue from '@astrojs/vue';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://rollcall.dawidolko.pl',
  output: 'static',
  trailingSlash: 'always',
  integrations: [vue()],
  build: {
    format: 'directory',
  },
});
