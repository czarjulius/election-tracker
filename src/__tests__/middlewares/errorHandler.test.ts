/**
 * Middleware Unit Tests
 * Tests error handling and utility middlewares
 */

import { Request, Response } from 'express';
import {
  requestTimeout,
  asyncHandler,
  globalErrorHandler,
  memoryMonitor,
} from '../../middlewares/errorHandler';
import { mockRequest, mockResponse, mockNext } from '../utils/testApp';

describe('Middlewares', () => {
  describe('requestTimeout', () => {
    it('should call next() for requests that complete in time', () => {
      const middleware = requestTimeout(1000);
      const req = {
        setTimeout: jest.fn(),
      } as unknown as Request;
      const { res } = mockResponse();
      (res as any).setTimeout = jest.fn();
      const next = mockNext();

      middleware(req, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should set timeout on request and response', () => {
      const middleware = requestTimeout(5000);
      const reqSetTimeout = jest.fn();
      const resSetTimeout = jest.fn();
      
      const req = { setTimeout: reqSetTimeout } as unknown as Request;
      const res = { setTimeout: resSetTimeout } as unknown as Response;
      const next = mockNext();

      middleware(req, res, next);

      expect(reqSetTimeout).toHaveBeenCalledWith(5000, expect.any(Function));
      expect(resSetTimeout).toHaveBeenCalledWith(5000, expect.any(Function));
    });
  });

  describe('asyncHandler', () => {
    it('should call the wrapped async function', async () => {
      const asyncFn = jest.fn().mockResolvedValue(undefined);
      const handler = asyncHandler(asyncFn);
      const req = mockRequest() as Request;
      const { res } = mockResponse();
      const next = mockNext();

      await handler(req, res as Response, next);

      expect(asyncFn).toHaveBeenCalledWith(req, res, next);
    });

    it('should pass errors to next()', async () => {
      const error = new Error('Test error');
      const asyncFn = jest.fn().mockRejectedValue(error);
      const handler = asyncHandler(asyncFn);
      const req = mockRequest() as Request;
      const { res } = mockResponse();
      const next = mockNext();

      await handler(req, res as Response, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('globalErrorHandler', () => {
    it('should return 500 for generic errors', () => {
      const error = new Error('Something went wrong');
      const req = mockRequest() as Request;
      const { res, json, status } = mockResponse();
      const next = mockNext();

      globalErrorHandler(error, req, res as Response, next);

      expect(status).toHaveBeenCalledWith(500);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Internal server error',
        })
      );
    });

    it('should return 413 for MulterError file size limit', () => {
      const error = new Error('File too large') as any;
      error.name = 'MulterError';
      error.code = 'LIMIT_FILE_SIZE';
      const req = mockRequest() as Request;
      const { res, json, status } = mockResponse();
      const next = mockNext();

      globalErrorHandler(error, req, res as Response, next);

      expect(status).toHaveBeenCalledWith(413);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'File too large',
        })
      );
    });

    it('should return 503 for SequelizeConnectionError', () => {
      const error = new Error('Connection refused') as any;
      error.name = 'SequelizeConnectionError';
      const req = mockRequest() as Request;
      const { res, json, status } = mockResponse();
      const next = mockNext();

      globalErrorHandler(error, req, res as Response, next);

      expect(status).toHaveBeenCalledWith(503);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Database connection error',
        })
      );
    });

    it('should return 504 for SequelizeTimeoutError', () => {
      const error = new Error('Query timeout') as any;
      error.name = 'SequelizeTimeoutError';
      const req = mockRequest() as Request;
      const { res, json, status } = mockResponse();
      const next = mockNext();

      globalErrorHandler(error, req, res as Response, next);

      expect(status).toHaveBeenCalledWith(504);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Database timeout',
        })
      );
    });
  });

  describe('memoryMonitor', () => {
    it('should call next() regardless of memory usage', () => {
      const middleware = memoryMonitor(500);
      const req = mockRequest() as Request;
      const { res } = mockResponse();
      const next = mockNext();

      middleware(req, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should log warning when memory exceeds threshold', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      const middleware = memoryMonitor(0.001); // Very low threshold to trigger warning
      const req = mockRequest() as Request;
      const { res } = mockResponse();
      const next = mockNext();

      middleware(req, res as Response, next);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('High memory usage')
      );
      consoleSpy.mockRestore();
    });
  });
});
