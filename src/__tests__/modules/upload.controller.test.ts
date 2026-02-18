/**
 * Upload Controller Unit Tests
 * Tests file upload and processing logic
 */

import { Request, Response } from 'express';
import { mockRequest, mockResponse } from '../utils/testApp';

// Mock the service and parser modules
jest.mock('../../modules/upload/upload.service', () => ({
  importElectionResults: jest.fn(),
  importElectionResultsStreaming: jest.fn(),
  clearAllData: jest.fn(),
}));

jest.mock('../../helpers/parser', () => ({
  parseElectionResults: jest.fn(),
}));

import {
  uploadFile,
  uploadText,
  clearData,
} from '../../modules/upload/upload.controller';
import * as service from '../../modules/upload/upload.service';
import * as parser from '../../helpers/parser';

// Helper to create a mock multer file
function createMockFile(content: string): Express.Multer.File {
  return {
    fieldname: 'file',
    originalname: 'results.txt',
    encoding: '7bit',
    mimetype: 'text/plain',
    size: content.length,
    buffer: Buffer.from(content),
    destination: '',
    filename: '',
    path: '',
    stream: null as any,
  };
}

describe('Upload Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('uploadFile', () => {
    it('should return 400 when no file is uploaded', async () => {
      const req = mockRequest({}) as Request;
      const { res, json, status } = mockResponse();

      await uploadFile(req, res as Response);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        success: false,
        error: 'No file uploaded',
      });
    });

    it('should process a valid file', async () => {
      const fileContent = 'Cambridge,9789,C,8708,L';
      const mockFile = createMockFile(fileContent);

      const mockParseResult = {
        results: [
          {
            name: 'Cambridge',
            parties: [
              { partyCode: 'C', votes: 9789 },
              { partyCode: 'L', votes: 8708 },
            ],
          },
        ],
        errors: [],
      };

      const mockImportResult = {
        success: true,
        processed: 1,
        created: 1,
        updated: 0,
        errors: [],
      };

      (parser.parseElectionResults as jest.Mock).mockReturnValue(mockParseResult);
      (service.importElectionResults as jest.Mock).mockResolvedValue(mockImportResult);

      const req = mockRequest({ file: mockFile }) as Request;
      const { res, json } = mockResponse();

      await uploadFile(req, res as Response);

      expect(parser.parseElectionResults).toHaveBeenCalledWith(fileContent);
      expect(service.importElectionResults).toHaveBeenCalledWith(mockParseResult);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'File processed successfully',
        })
      );
    });

    it('should return 400 when file has no valid results', async () => {
      const mockFile = createMockFile('invalid data');

      const mockParseResult = {
        results: [],
        errors: [{ line: 1, content: 'invalid data', error: 'Invalid format' }],
      };

      (parser.parseElectionResults as jest.Mock).mockReturnValue(mockParseResult);

      const req = mockRequest({ file: mockFile }) as Request;
      const { res, json, status } = mockResponse();

      await uploadFile(req, res as Response);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Failed to parse file - no valid results found',
        })
      );
    });

    it('should use streaming for large files (>5MB)', async () => {
      // Create a mock file larger than 5MB
      const largeContent = 'a'.repeat(6 * 1024 * 1024);
      const mockFile = createMockFile(largeContent);

      const mockImportResult = {
        success: true,
        processed: 100,
        created: 100,
        updated: 0,
        errors: [],
      };

      (service.importElectionResultsStreaming as jest.Mock).mockResolvedValue(mockImportResult);

      const req = mockRequest({ file: mockFile }) as Request;
      const { res, json } = mockResponse();

      await uploadFile(req, res as Response);

      expect(service.importElectionResultsStreaming).toHaveBeenCalled();
      expect(parser.parseElectionResults).not.toHaveBeenCalled();
    });

    it('should handle import errors gracefully', async () => {
      const mockFile = createMockFile('Cambridge,9789,C,8708,L');

      const mockParseResult = {
        results: [{ name: 'Cambridge', parties: [] }],
        errors: [],
      };

      (parser.parseElectionResults as jest.Mock).mockReturnValue(mockParseResult);
      (service.importElectionResults as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const req = mockRequest({ file: mockFile }) as Request;
      const { res, json, status } = mockResponse();

      await uploadFile(req, res as Response);

      expect(status).toHaveBeenCalledWith(500);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Failed to process file',
        })
      );
    });
  });

  describe('uploadText', () => {
    it('should return 400 when no data is provided', async () => {
      const req = mockRequest({ body: {} }) as Request;
      const { res, json, status } = mockResponse();

      await uploadText(req, res as Response);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'No data provided. Send data in the "data" field.',
        })
      );
    });

    it('should return 400 when data is not a string', async () => {
      const req = mockRequest({ body: { data: 123 } }) as Request;
      const { res, json, status } = mockResponse();

      await uploadText(req, res as Response);

      expect(status).toHaveBeenCalledWith(400);
    });

    it('should process valid text data', async () => {
      const textData = 'Cambridge,9789,C,8708,L';

      const mockParseResult = {
        results: [
          {
            name: 'Cambridge',
            parties: [
              { partyCode: 'C', votes: 9789 },
              { partyCode: 'L', votes: 8708 },
            ],
          },
        ],
        errors: [],
      };

      const mockImportResult = {
        success: true,
        processed: 1,
        created: 1,
        updated: 0,
        errors: [],
      };

      (parser.parseElectionResults as jest.Mock).mockReturnValue(mockParseResult);
      (service.importElectionResults as jest.Mock).mockResolvedValue(mockImportResult);

      const req = mockRequest({ body: { data: textData } }) as Request;
      const { res, json } = mockResponse();

      await uploadText(req, res as Response);

      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Data processed successfully',
        })
      );
    });
  });

  describe('clearData', () => {
    it('should clear all data successfully', async () => {
      (service.clearAllData as jest.Mock).mockResolvedValue(undefined);

      const req = mockRequest({}) as Request;
      const { res, json } = mockResponse();

      await clearData(req, res as Response);

      expect(service.clearAllData).toHaveBeenCalled();
      expect(json).toHaveBeenCalledWith({
        success: true,
        message: 'All election data cleared',
      });
    });

    it('should handle errors when clearing data', async () => {
      (service.clearAllData as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const req = mockRequest({}) as Request;
      const { res, json, status } = mockResponse();

      await clearData(req, res as Response);

      expect(status).toHaveBeenCalledWith(500);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Failed to clear data',
        })
      );
    });
  });
});
