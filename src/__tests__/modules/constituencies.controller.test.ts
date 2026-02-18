/**
 * Constituencies Controller Unit Tests
 * Tests the HTTP request handling logic
 */

import { Request, Response } from 'express';
import { mockRequest, mockResponse, mockNext } from '../utils/testApp';

// Mock the service module
jest.mock('../../modules/constituencies/constituencies.service', () => ({
  getAllConstituencies: jest.fn(),
  getConstituencyById: jest.fn(),
  searchConstituencies: jest.fn(),
}));

import {
  getConstituencies,
  getConstituency,
} from '../../modules/constituencies/constituencies.controller';
import * as service from '../../modules/constituencies/constituencies.service';

describe('Constituencies Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getConstituencies', () => {
    const mockPaginatedResult = {
      data: [
        {
          id: 1,
          name: 'Cambridge',
          parties: [
            { partyCode: 'C', votes: 9789, percentage: 52.1 },
            { partyCode: 'L', votes: 8708, percentage: 46.4 },
          ],
          totalVotes: 18497,
          winner: { partyCode: 'C', votes: 9789, percentage: 52.1 },
        },
      ],
      pagination: {
        page: 1,
        limit: 9,
        total: 1,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    };

    it('should return all constituencies with pagination', async () => {
      (service.getAllConstituencies as jest.Mock).mockResolvedValue(mockPaginatedResult);

      const req = mockRequest({ query: {} }) as Request;
      const { res, json } = mockResponse();

      await getConstituencies(req, res as Response);

      expect(service.getAllConstituencies).toHaveBeenCalledWith(1);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          count: 1,
          data: mockPaginatedResult.data,
          pagination: mockPaginatedResult.pagination,
        })
      );
    });

    it('should handle page parameter', async () => {
      (service.getAllConstituencies as jest.Mock).mockResolvedValue(mockPaginatedResult);

      const req = mockRequest({ query: { page: '2' } }) as Request;
      const { res } = mockResponse();

      await getConstituencies(req, res as Response);

      expect(service.getAllConstituencies).toHaveBeenCalledWith(2);
    });

    it('should handle invalid page parameter', async () => {
      (service.getAllConstituencies as jest.Mock).mockResolvedValue(mockPaginatedResult);

      const req = mockRequest({ query: { page: 'invalid' } }) as Request;
      const { res } = mockResponse();

      await getConstituencies(req, res as Response);

      expect(service.getAllConstituencies).toHaveBeenCalledWith(1);
    });

    it('should handle negative page parameter', async () => {
      (service.getAllConstituencies as jest.Mock).mockResolvedValue(mockPaginatedResult);

      const req = mockRequest({ query: { page: '-5' } }) as Request;
      const { res } = mockResponse();

      await getConstituencies(req, res as Response);

      expect(service.getAllConstituencies).toHaveBeenCalledWith(1);
    });

    it('should search when search parameter is provided', async () => {
      (service.searchConstituencies as jest.Mock).mockResolvedValue(mockPaginatedResult);

      const req = mockRequest({ query: { search: 'Cambridge' } }) as Request;
      const { res, json } = mockResponse();

      await getConstituencies(req, res as Response);

      expect(service.searchConstituencies).toHaveBeenCalledWith('Cambridge', 1);
      expect(service.getAllConstituencies).not.toHaveBeenCalled();
    });

    it('should handle search with page parameter', async () => {
      (service.searchConstituencies as jest.Mock).mockResolvedValue(mockPaginatedResult);

      const req = mockRequest({ query: { search: 'London', page: '3' } }) as Request;
      const { res } = mockResponse();

      await getConstituencies(req, res as Response);

      expect(service.searchConstituencies).toHaveBeenCalledWith('London', 3);
    });

    it('should return 500 on service error', async () => {
      (service.getAllConstituencies as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const req = mockRequest({ query: {} }) as Request;
      const { res, json, status } = mockResponse();

      await getConstituencies(req, res as Response);

      expect(status).toHaveBeenCalledWith(500);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Failed to fetch constituencies',
        })
      );
    });
  });

  describe('getConstituency', () => {
    const mockConstituency = {
      id: 1,
      name: 'Cambridge',
      parties: [
        { partyCode: 'C', votes: 9789, percentage: 52.1 },
        { partyCode: 'L', votes: 8708, percentage: 46.4 },
      ],
      totalVotes: 18497,
      winner: { partyCode: 'C', votes: 9789, percentage: 52.1 },
    };

    it('should return a constituency by ID', async () => {
      (service.getConstituencyById as jest.Mock).mockResolvedValue(mockConstituency);

      const req = mockRequest({ params: { identifier: '1' } }) as Request;
      const { res, json } = mockResponse();

      await getConstituency(req, res as Response);

      expect(service.getConstituencyById).toHaveBeenCalledWith('1');
      expect(json).toHaveBeenCalledWith({
        success: true,
        data: mockConstituency,
      });
    });

    it('should return a constituency by name', async () => {
      (service.getConstituencyById as jest.Mock).mockResolvedValue(mockConstituency);

      const req = mockRequest({ params: { identifier: 'Cambridge' } }) as Request;
      const { res, json } = mockResponse();

      await getConstituency(req, res as Response);

      expect(service.getConstituencyById).toHaveBeenCalledWith('Cambridge');
    });

    it('should return 404 when constituency not found', async () => {
      (service.getConstituencyById as jest.Mock).mockResolvedValue(null);

      const req = mockRequest({ params: { identifier: '999' } }) as Request;
      const { res, json, status } = mockResponse();

      await getConstituency(req, res as Response);

      expect(status).toHaveBeenCalledWith(404);
      expect(json).toHaveBeenCalledWith({
        success: false,
        error: 'Constituency not found',
      });
    });

    it('should return 500 on service error', async () => {
      (service.getConstituencyById as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const req = mockRequest({ params: { identifier: '1' } }) as Request;
      const { res, json, status } = mockResponse();

      await getConstituency(req, res as Response);

      expect(status).toHaveBeenCalledWith(500);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Failed to fetch constituency',
        })
      );
    });
  });
});
