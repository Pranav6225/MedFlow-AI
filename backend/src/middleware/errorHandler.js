import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Catches unmatched routes and forwards a 404 ApiError to the error middleware.
 */
export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Centralized Express error-handling middleware.
 * Formats both operational ApiError instances and unexpected server errors.
 */
export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    console.error(`[Error] ${err.message}`);
  }

  const responseBody = {
    success: false,
    error: {
      message: err.message || 'Internal server error',
      statusCode,
      ...(err.details ? { details: err.details } : {}),
      ...(env.nodeEnv === 'development' && err.stack
        ? { stack: err.stack }
        : {}),
    },
  };

  res.status(statusCode).json(responseBody);
}
