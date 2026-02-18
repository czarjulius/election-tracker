/**
 * Streaming Parser Unit Tests
 * Tests the memory-efficient streaming parser for large files
 */

import {
  parseElectionResultsStream,
  streamParseGenerator,
} from '../../helpers/streamParser';

describe('StreamParser', () => {
  describe('parseElectionResultsStream', () => {
    it('should parse a simple buffer correctly', async () => {
      const content = 'Cambridge,9789,C,8708,L\nBedford,6643,C,5276,L';
      const buffer = Buffer.from(content);

      const batches: Array<{ results: any[]; errors: any[] }> = [];

      const result = await parseElectionResultsStream(buffer, {
        batchSize: 10,
        onBatch: async (batch, errors) => {
          batches.push({ results: batch, errors });
        },
      });

      expect(result.totalProcessed).toBe(2);
      expect(result.totalErrors).toBe(0);
    });

    it('should process in batches of specified size', async () => {
      // Create content with 5 lines
      const lines = [
        'Constituency1,1000,C,900,L',
        'Constituency2,1000,C,900,L',
        'Constituency3,1000,C,900,L',
        'Constituency4,1000,C,900,L',
        'Constituency5,1000,C,900,L',
      ];
      const buffer = Buffer.from(lines.join('\n'));

      let batchCount = 0;
      const batchSizes: number[] = [];

      await parseElectionResultsStream(buffer, {
        batchSize: 2,
        onBatch: async (batch) => {
          batchCount++;
          batchSizes.push(batch.length);
        },
      });

      expect(batchCount).toBe(3); // 2 + 2 + 1
      expect(batchSizes).toEqual([2, 2, 1]);
    });

    it('should call onProgress callback', async () => {
      const content = 'Cambridge,9789,C,8708,L\nBedford,6643,C,5276,L';
      const buffer = Buffer.from(content);

      const progressCalls: number[] = [];

      await parseElectionResultsStream(buffer, {
        batchSize: 1,
        onBatch: async () => {},
        onProgress: (processed) => {
          progressCalls.push(processed);
        },
      });

      expect(progressCalls.length).toBeGreaterThan(0);
    });

    it('should handle empty buffer', async () => {
      const buffer = Buffer.from('');

      const result = await parseElectionResultsStream(buffer, {
        onBatch: async () => {},
      });

      expect(result.totalProcessed).toBe(0);
      expect(result.totalErrors).toBe(0);
    });

    it('should collect parse errors', async () => {
      const content = 'Cambridge,9789,C,8708,L\nInvalidLine\nBedford,6643,C,5276,L';
      const buffer = Buffer.from(content);

      const allErrors: any[] = [];

      await parseElectionResultsStream(buffer, {
        batchSize: 10,
        onBatch: async (batch, errors) => {
          allErrors.push(...errors);
        },
      });

      expect(allErrors.length).toBe(1);
      expect(allErrors[0].line).toBe(2);
    });

    it('should handle escaped commas', async () => {
      const content = 'Barrow and Furness\\, South,5000,C,4000,L';
      const buffer = Buffer.from(content);

      let parsedName = '';

      await parseElectionResultsStream(buffer, {
        onBatch: async (batch) => {
          if (batch.length > 0) {
            parsedName = batch[0].name;
          }
        },
      });

      expect(parsedName).toBe('Barrow and Furness, South');
    });
  });

  describe('streamParseGenerator', () => {
    it('should yield results one at a time', async () => {
      const content = 'Cambridge,9789,C,8708,L\nBedford,6643,C,5276,L';
      const buffer = Buffer.from(content);

      const results: any[] = [];

      for await (const { result, error } of streamParseGenerator(buffer)) {
        if (result) {
          results.push(result);
        }
      }

      expect(results).toHaveLength(2);
      expect(results[0].name).toBe('Cambridge');
      expect(results[1].name).toBe('Bedford');
    });

    it('should yield errors for invalid lines', async () => {
      const content = 'Cambridge,9789,C,8708,L\nInvalidLine';
      const buffer = Buffer.from(content);

      const errors: any[] = [];

      for await (const { error } of streamParseGenerator(buffer)) {
        if (error) {
          errors.push(error);
        }
      }

      expect(errors).toHaveLength(1);
    });

    it('should include line numbers', async () => {
      const content = 'Cambridge,9789,C,8708,L\nBedford,6643,C,5276,L';
      const buffer = Buffer.from(content);

      const lineNumbers: number[] = [];

      for await (const { line } of streamParseGenerator(buffer)) {
        lineNumbers.push(line);
      }

      expect(lineNumbers).toEqual([1, 2]);
    });
  });
});
