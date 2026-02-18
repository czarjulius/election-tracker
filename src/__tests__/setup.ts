/**
 * Jest Test Setup
 * Runs before all tests to configure the test environment
 */

// Extend Jest timeout for integration tests
jest.setTimeout(10000);

// Suppress console logs during tests (optional - uncomment to enable)
// global.console = {
//   ...console,
//   log: jest.fn(),
//   debug: jest.fn(),
//   info: jest.fn(),
//   warn: jest.fn(),
// };

// Clean up after all tests
afterAll(async () => {
  // Allow time for any pending operations to complete
  await new Promise(resolve => setTimeout(resolve, 100));
});
