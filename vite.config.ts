import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import wordsHandler from './api/words'
import iceServersHandler from './api/ice-servers'

const localApiPlugin = (): Plugin => ({
  name: 'deception-doodle-local-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const path = (req.url || '').split('?')[0];
      if (path === '/api/words') {
        await wordsHandler(req, res);
        return;
      }
      if (path === '/api/ice-servers') {
        await iceServersHandler(req, res);
        return;
      }
      next();
    });
  }
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const [key, val] of Object.entries(env)) {
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }

  return {
    plugins: [react(), localApiPlugin()],
    css: {
      postcss: {
        plugins: [
          tailwindcss,
          autoprefixer,
        ],
      },
    },
  };
});
