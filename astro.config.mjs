import { defineConfig } from 'astro/config';

export default defineConfig({
  // Set this to the real address once the site has a domain (used for share links).
  // site: 'https://www.example.com',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
});
