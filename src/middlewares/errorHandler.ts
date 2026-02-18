import { Request, Response, NextFunction } from 'express';

/**
 * Request timeout middleware
 * Prevents requests from hanging indefinitely
 */
export function requestTimeout(timeoutMs: number = 30000) {
  return (req: Request, res: Response, next: NextFunction) => {
    // Set timeout for the request
    req.setTimeout(timeoutMs, () => {
      if (!res.headersSent) {
        res.status(408).json({
          success: false,
          error: 'Request timeout',
          message: `Request exceeded ${timeoutMs / 1000} seconds`,
        });
      }
    });

    // Set timeout for the response
    res.setTimeout(timeoutMs, () => {
      if (!res.headersSent) {
        res.status(503).json({
          success: false,
          error: 'Response timeout',
          message: `Server took too long to respond`,
        });
      }
    });

    next();
  };
}

/**
 * Error handler for async routes
 * Catches unhandled promise rejections
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Global error handler middleware
 */
export function globalErrorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error('Unhandled error:', err);

  // Handle multer errors
  if (err.name === 'MulterError') {
    if ((err as any).code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        error: 'File too large',
        message: 'The uploaded file exceeds the size limit',
      });
    }
  }

  // Handle Sequelize errors
  if (err.name === 'SequelizeConnectionError') {
    return res.status(503).json({
      success: false,
      error: 'Database connection error',
      message: 'Unable to connect to the database',
    });
  }

  if (err.name === 'SequelizeTimeoutError') {
    return res.status(504).json({
      success: false,
      error: 'Database timeout',
      message: 'The database operation timed out',
    });
  }

  // Generic error response
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred',
  });
}

/**
 * Memory usage monitor middleware
 * Logs warnings when memory usage is high
 */
export function memoryMonitor(thresholdMB: number = 500) {
  return (req: Request, res: Response, next: NextFunction) => {
    const memUsage = process.memoryUsage();
    const heapUsedMB = memUsage.heapUsed / 1024 / 1024;

    if (heapUsedMB > thresholdMB) {
      console.warn(`High memory usage detected: ${heapUsedMB.toFixed(2)}MB`);
    }

    next();
  };
}
