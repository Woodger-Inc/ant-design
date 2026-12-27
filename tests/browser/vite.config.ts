import { text } from 'node:stream/consumers';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, type Plugin } from 'vite';

// WebKit's intercepted request body omits file bytes. Echo what the server actually received.
const uploadFixture: Plugin = {
  name: 'upload-fixture',
  configureServer(server) {
    server.middlewares.use('/upload-fixture/a.txt', async (request, response, next) => {
      try {
        const body = await text(request);
        response.writeHead(201, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify({
          uploaded: true,
          method: request.method,
          header: request.headers['x-upload-fixture'],
          body
        }));
      }
      catch (error) {
        next(error);
      }
    });
  }
};

export default defineConfig({
  root: fileURLToPath(new URL('./fixtures', import.meta.url)),
  plugins: [svelte({ configFile: false }), uploadFixture],
  resolve: { dedupe: ['svelte', 'dayjs'] },
  server: {
    host: '127.0.0.1',
    port: 4175,
    strictPort: true,
    fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] }
  }
});
