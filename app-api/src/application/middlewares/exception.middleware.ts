import type { ErrorRequestHandler } from 'express';
import { HttpException } from '../exceptions/http.exception.ts';

export const exceptionMiddleware: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpException) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
};
