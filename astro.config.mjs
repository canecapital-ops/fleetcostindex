import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://fleetcostindex.com',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
});
