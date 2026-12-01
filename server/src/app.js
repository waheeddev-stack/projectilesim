import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import authRoutes from './routes/auth.js';
import experimentRoutes from './routes/experiments.js';
import statsRoutes from './routes/stats.js';
import { errorHandler } from './lib/errors.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  // Behind Render's / Vercel's proxies: use the real client IP (rate limiting) and https detection.
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      // Comma separated list of allowed browser origins.
      origin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
        .split(',')
        .map((s) => s.trim().replace(/\/+$/, ''))
        .filter(Boolean),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '50kb' }));
  app.use(cookieParser());

  const apiRouter = express.Router();
  apiRouter.get('/health', (req, res) => res.json({ ok: true }));
  apiRouter.use('/auth', authRoutes);
  apiRouter.use('/experiments', experimentRoutes);
  apiRouter.use('/stats', statsRoutes);
  apiRouter.use((req, res) =>
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Unknown API route' } }),
  );

  app.use('/api', apiRouter);
  app.get('/', (req, res) => res.json({ ok: true, service: 'projectile-api' }));
  // Fallback mount at root in case a deployed client sets VITE_API_URL without the /api suffix.
  app.use('/', apiRouter);
  app.use(errorHandler);
  return app;
}
