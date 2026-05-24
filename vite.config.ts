import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// NOTE: do not add `define: { 'process.env.SOMETHING': ... }` for secrets here.
// Vite inlines those values into the client bundle, exposing them to anyone who
// opens the site. The game requires no API keys and reads no secrets at build time.
export default defineConfig(() => {
    return {
      server: {
        port: 3000,
        // Bound to localhost only. Use `--host` on the CLI if you intentionally
        // need to reach the dev server from another device on your network.
        host: '127.0.0.1',
      },
      plugins: [react()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
