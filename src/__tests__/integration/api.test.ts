/**
 * API Integration Tests
 * Tests the complete request/response cycle for API endpoints
 * Uses mocked database to avoid external dependencies
 */

import request from 'supertest';
import express, { Express } from 'express';
import cors from 'cors';

// Mock the database module before importing anything else
const mockConstituencyFindAndCountAll = jest.fn();
const mockConstituencyFindOne = jest.fn();
const mockConstituencyFindAll = jest.fn();
const mockConstituencyBulkCreate = jest.fn();
const mockConstituencyDestroy = jest.fn();
const mockConstituencyCount = jest.fn();
const mockPartyResultFindAll = jest.fn();
const mockPartyResultBulkCreate = jest.fn();
const mockPartyResultDestroy = jest.fn();
const mockPartyResultSum = jest.fn();
const mockSequelizeQuery = jest.fn();
const mockSequelizeTransaction = jest.fn(() => ({
  commit: jest.fn().mockResolvedValue(undefined),
  rollback: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('../../db', () => ({
  sequelize: {
    query: mockSequelizeQuery,
    transaction: mockSequelizeTransaction,
    where: jest.fn(),
  },
  Constituency: {
    findAndCountAll: mockConstituencyFindAndCountAll,
    findOne: mockConstituencyFindOne,
    findAll: mockConstituencyFindAll,
    bulkCreate: mockConstituencyBulkCreate,
    destroy: mockConstituencyDestroy,
    count: mockConstituencyCount,
  },
  PartyResult: {
    findAll: mockPartyResultFindAll,
    bulkCreate: mockPartyResultBulkCreate,
    destroy: mockPartyResultDestroy,
    sum: mockPartyResultSum,
  },
  initializeDatabase: jest.fn().mockResolvedValue(undefined),
}));

describe('API Integration Tests', () => {
  let app: Express;

  beforeAll(async () => {
    // Create a minimal Express app for testing
    app = express();
    app.use(cors());
    app.use(express.json());

    // Import routes after mocking
    const apiRoutes = (await import('../../routes')).default;
    app.use('/api', apiRoutes);

    // Health endpoint
    app.get('/api/health', (req, res) => {
      res.json({ status: 'ok' });
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
    });
  });

  describe('GET /api/constituencies', () => {
    const mockConstituencies = [
      {
        id: 1,
        name: 'Cambridge',
        partyResults: [
          { id: 1, constituencyId: 1, partyCode: 'C', votes: 9789 },
          { id: 2, constituencyId: 1, partyCode: 'L', votes: 8708 },
        ],
      },
      {
        id: 2,
        name: 'Bedford',
        partyResults: [
          { id: 3, constituencyId: 2, partyCode: 'C', votes: 6643 },
          { id: 4, constituencyId: 2, partyCode: 'L', votes: 5276 },
        ],
      },
    ];

    it('should return paginated constituencies', async () => {
      mockConstituencyFindAndCountAll.mockResolvedValue({
        count: 2,
        rows: mockConstituencies,
      });

      const response = await request(app).get('/api/constituencies');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination).toBeDefined();
      expect(response.body.pagination.page).toBe(1);
    });

    it('should handle page parameter', async () => {
      mockConstituencyFindAndCountAll.mockResolvedValue({
        count: 20,
        rows: mockConstituencies,
      });

      const response = await request(app).get('/api/constituencies?page=2');

      expect(response.status).toBe(200);
      expect(mockConstituencyFindAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          offset: 9, // (page - 1) * limit = (2 - 1) * 9
        })
      );
    });

    it('should handle search parameter', async () => {
      mockConstituencyFindAndCountAll.mockResolvedValue({
        count: 1,
        rows: [mockConstituencies[0]],
      });

      const response = await request(app).get('/api/constituencies?search=Cambridge');

      expect(response.status).toBe(200);
      expect(mockConstituencyFindAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.anything(),
        })
      );
    });

    it('should return empty array when no constituencies found', async () => {
      mockConstituencyFindAndCountAll.mockResolvedValue({
        count: 0,
        rows: [],
      });

      const response = await request(app).get('/api/constituencies');

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(0);
      expect(response.body.pagination.total).toBe(0);
    });
  });

  describe('GET /api/constituencies/:identifier', () => {
    const mockConstituency = {
      id: 1,
      name: 'Cambridge',
      partyResults: [
        { id: 1, constituencyId: 1, partyCode: 'C', votes: 9789 },
        { id: 2, constituencyId: 1, partyCode: 'L', votes: 8708 },
      ],
    };

    it('should return constituency by ID', async () => {
      mockConstituencyFindOne.mockResolvedValue(mockConstituency);

      const response = await request(app).get('/api/constituencies/1');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Cambridge');
    });

    it('should return constituency by name', async () => {
      mockConstituencyFindOne.mockResolvedValue(mockConstituency);

      const response = await request(app).get('/api/constituencies/Cambridge');

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('Cambridge');
    });

    it('should return 404 when constituency not found', async () => {
      mockConstituencyFindOne.mockResolvedValue(null);

      const response = await request(app).get('/api/constituencies/999');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Constituency not found');
    });
  });

  describe('GET /api/results', () => {
    it('should return national results', async () => {
      const mockVotesByParty = [
        { partyCode: 'C', totalVotes: '100000' },
        { partyCode: 'L', totalVotes: '90000' },
      ];
      const mockMps = [
        { partyCode: 'C', mps: '50' },
        { partyCode: 'L', mps: '45' },
      ];

      mockPartyResultFindAll.mockResolvedValue(mockVotesByParty);
      mockSequelizeQuery.mockResolvedValue(mockMps);
      mockConstituencyCount.mockResolvedValue(95);
      mockPartyResultSum.mockResolvedValue(190000);

      const response = await request(app).get('/api/results');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
    });

    it('should return empty results when no data', async () => {
      mockPartyResultFindAll.mockResolvedValue([]);
      mockSequelizeQuery.mockResolvedValue([]);
      mockConstituencyCount.mockResolvedValue(0);
      mockPartyResultSum.mockResolvedValue(0);

      const response = await request(app).get('/api/results');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /api/upload/text', () => {
    it('should reject empty data', async () => {
      const response = await request(app)
        .post('/api/upload/text')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject non-string data', async () => {
      const response = await request(app)
        .post('/api/upload/text')
        .send({ data: 123 });

      expect(response.status).toBe(400);
    });

    it('should process valid text data', async () => {
      // Mock the necessary functions for processing
      mockConstituencyBulkCreate.mockResolvedValue([
        { id: 1, name: 'Cambridge' },
      ]);
      mockConstituencyFindAll.mockResolvedValue([
        { id: 1, name: 'Cambridge' },
      ]);
      mockPartyResultBulkCreate.mockResolvedValue([]);

      const response = await request(app)
        .post('/api/upload/text')
        .send({ data: 'Cambridge,9789,C,8708,L' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('DELETE /api/upload/clear', () => {
    it('should clear all data', async () => {
      mockPartyResultDestroy.mockResolvedValue(undefined);
      mockConstituencyDestroy.mockResolvedValue(undefined);

      const response = await request(app).delete('/api/upload/clear');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('All election data cleared');
    });
  });
});
