import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { videosRouter } from '../videos/videos.router.ts';
import { productTagsRouter } from '../product-tags/product-tags.router.ts';
import { productTagsScrapeRouter } from '../product-tags/product-tags-scrape.router.ts';
import { authRouter } from '../auth/auth.router.ts';
import { usersRouter } from '../users/users.router.ts';
import { analyticsRouter } from '../analytics/analytics.router.ts';
import { uploadsRouter } from '../uploads/uploads.router.ts';
import { optionalAuth } from './middlewares/auth.middleware.ts';
import { notFoundMiddleware } from './middlewares/notFound.middleware.ts';
import { exceptionMiddleware } from './middlewares/exception.middleware.ts';
import { globalLimiter } from './middlewares/rate-limit.middleware.ts';

export const app = express();

const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:3000';

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: 'no-referrer' },
  }),
);

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  }),
);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

// [bench] логування часу відгуку API — використовується для метрик розділу 3.4.
// Прибрати після зняття вимірів.
if (process.env.BENCH_API === '1') {
  app.use((req, res, next) => {
    const t0 = performance.now();
    res.on('finish', () => {
      console.log(`[bench] ${req.method} ${req.path} ${res.statusCode} ${(performance.now() - t0).toFixed(1)} мс`);
    });
    next();
  });
}

app.get('/healthz', (_req: Request, res: Response) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.use((req: Request, _res: Response, next: NextFunction) => {
  if (req.path === '/healthz') return next();
  return globalLimiter(req, _res, next);
});

// Make req.user available to all downstream handlers (no enforcement here).
app.use(optionalAuth);

const API_PREFIX = '/api';
app.use(`${API_PREFIX}/auth`, authRouter);
app.use(`${API_PREFIX}/users`, usersRouter);
app.use(`${API_PREFIX}/uploads`, uploadsRouter);
app.use(`${API_PREFIX}/videos`, videosRouter);
app.use(`${API_PREFIX}/product-tags`, productTagsScrapeRouter);
app.use(`${API_PREFIX}/videos/:videoId/product-tags`, productTagsRouter);
app.use(`${API_PREFIX}/videos/:videoId`, analyticsRouter);

app.use(notFoundMiddleware);
app.use(exceptionMiddleware);
