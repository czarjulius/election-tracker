/**
 * Mock Database Models for Testing
 * Provides mock implementations of Sequelize models
 */

// Mock constituency data
export const mockConstituencies = [
  {
    id: 1,
    name: 'Cambridge',
    partyResults: [
      { id: 1, constituencyId: 1, partyCode: 'C', votes: 9789 },
      { id: 2, constituencyId: 1, partyCode: 'L', votes: 8708 },
      { id: 3, constituencyId: 1, partyCode: 'LD', votes: 410 },
    ],
  },
  {
    id: 2,
    name: 'Bedford',
    partyResults: [
      { id: 4, constituencyId: 2, partyCode: 'C', votes: 6643 },
      { id: 5, constituencyId: 2, partyCode: 'L', votes: 5276 },
    ],
  },
  {
    id: 3,
    name: 'Oxford',
    partyResults: [
      { id: 6, constituencyId: 3, partyCode: 'L', votes: 7500 },
      { id: 7, constituencyId: 3, partyCode: 'C', votes: 6000 },
    ],
  },
];

// Mock party results
export const mockPartyResults = mockConstituencies.flatMap(c => c.partyResults);

// Mock Constituency model
export const mockConstituencyModel = {
  findAndCountAll: jest.fn(),
  findOne: jest.fn(),
  findAll: jest.fn(),
  create: jest.fn(),
  bulkCreate: jest.fn(),
  upsert: jest.fn(),
  destroy: jest.fn(),
};

// Mock PartyResult model
export const mockPartyResultModel = {
  findAll: jest.fn(),
  create: jest.fn(),
  bulkCreate: jest.fn(),
  upsert: jest.fn(),
  destroy: jest.fn(),
};

// Mock Sequelize instance
export const mockSequelize = {
  query: jest.fn(),
  transaction: jest.fn(() => ({
    commit: jest.fn(),
    rollback: jest.fn(),
  })),
  where: jest.fn(),
};

// Reset all mocks
export function resetMocks() {
  Object.values(mockConstituencyModel).forEach(mock => {
    if (typeof mock === 'function' && 'mockReset' in mock) {
      (mock as jest.Mock).mockReset();
    }
  });
  Object.values(mockPartyResultModel).forEach(mock => {
    if (typeof mock === 'function' && 'mockReset' in mock) {
      (mock as jest.Mock).mockReset();
    }
  });
  Object.values(mockSequelize).forEach(mock => {
    if (typeof mock === 'function' && 'mockReset' in mock) {
      (mock as jest.Mock).mockReset();
    }
  });
}
