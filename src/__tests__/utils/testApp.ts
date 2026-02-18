/**
 * Express App Factory for Testing
 * Creates a configured Express app without starting the server
 */

import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import apiRoutes from '../../routes';
import {
  requestTimeout,
  globalErrorHandler,
} from '../../middlewares/errorHandler';

/**
 * Create an Express app instance for testing
 * Does not connect to the database - use mocks instead
 */
export function createTestApp(): Express {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(requestTimeout(5000)); // Shorter timeout for tests

  // API Routes
  app.use('/api', apiRoutes);

  // Health check endpoint
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Global error handler
  app.use(globalErrorHandler);

  return app;
}

/**
 * Helper to create a mock request object
 */
export function mockRequest(overrides: Partial<Request> = {}): Partial<Request> {
  return {
    body: {},
    params: {},
    query: {},
    headers: {},
    ...overrides,
  };
}

/**
 * Helper to create a mock response object
 */
export function mockResponse(): {
  res: Partial<Response>;
  json: jest.Mock;
  status: jest.Mock;
  send: jest.Mock;
} {
  const json = jest.fn();
  const status = jest.fn().mockReturnThis();
  const send = jest.fn();

  const res: Partial<Response> = {
    json,
    status,
    send,
    headersSent: false,
  };

  return { res, json, status, send };
}

/**
 * Helper to create a mock next function
 */
export function mockNext(): jest.Mock {
  return jest.fn();
}
