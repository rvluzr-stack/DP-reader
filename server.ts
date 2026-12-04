import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  // Block direct public exposure of internal project files
  app.use((req, res, next) => {
    const blocked = /^\/(server\.ts|package(-lock)?\.json|metadata\.json|tsconfig\.json|vite\.config\.ts|node_modules(\/|$))/i;
    if (blocked.test(req.path)) {
      return res.status(404).end();
    }
    next();
  });

  // Serve existing Dragon Providence scene player and game assets at original paths
  app.use('/player', express.static(path.join(ROOT_DIR, 'player')));
  app.use(
    '/cdn00.drapro-nutaku.dmmgames.com',
    express.static(path.join(ROOT_DIR, 'cdn00.drapro-nutaku.dmmgames.com'))
  );
  app.use('/uiimage_gabaritos', express.static(path.join(ROOT_DIR, 'uiimage_gabaritos')));

  app.get('/ScenePlayer.html', (_req, res) => {
    res.sendFile(path.join(ROOT_DIR, 'ScenePlayer.html'));
  });

  app.get('/CardID.xml', (_req, res) => {
    res.type('application/xml');
    res.sendFile(path.join(ROOT_DIR, 'CardID.xml'));
  });

  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: false,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`DraPro Scene Player running at http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
