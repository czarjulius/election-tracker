/**
 * Parser Unit Tests
 * Tests the election results file parsing logic
 */

import {
  parseElectionResults,
  isValidPartyCode,
  isValidVotes,
} from '../../helpers/parser';

describe('Parser', () => {
  describe('parseElectionResults', () => {
    it('should parse a valid single-line file', () => {
      const content = 'Cambridge,9789,C,8708,L,410,LD';
      const result = parseElectionResults(content);

      expect(result.errors).toHaveLength(0);
      expect(result.results).toHaveLength(1);
      expect(result.results[0].name).toBe('Cambridge');
      expect(result.results[0].parties).toHaveLength(3);
      expect(result.results[0].parties[0]).toEqual({ partyCode: 'C', votes: 9789 });
      expect(result.results[0].parties[1]).toEqual({ partyCode: 'L', votes: 8708 });
      expect(result.results[0].parties[2]).toEqual({ partyCode: 'LD', votes: 410 });
    });

    it('should parse multiple lines', () => {
      const content = `Cambridge,9789,C,8708,L
Bedford,6643,C,5276,L
Oxford,7500,L,6000,C`;

      const result = parseElectionResults(content);

      expect(result.errors).toHaveLength(0);
      expect(result.results).toHaveLength(3);
      expect(result.results[0].name).toBe('Cambridge');
      expect(result.results[1].name).toBe('Bedford');
      expect(result.results[2].name).toBe('Oxford');
    });

    it('should handle escaped commas in constituency names', () => {
      const content = 'Barrow and Furness\\, South,5000,C,4000,L';
      const result = parseElectionResults(content);

      expect(result.errors).toHaveLength(0);
      expect(result.results).toHaveLength(1);
      expect(result.results[0].name).toBe('Barrow and Furness, South');
    });

    it('should skip empty lines', () => {
      const content = `Cambridge,9789,C,8708,L

Bedford,6643,C,5276,L

`;

      const result = parseElectionResults(content);

      expect(result.errors).toHaveLength(0);
      expect(result.results).toHaveLength(2);
    });

    it('should handle whitespace around values', () => {
      const content = '  Cambridge  ,  9789  ,  C  ,  8708  ,  L  ';
      const result = parseElectionResults(content);

      expect(result.errors).toHaveLength(0);
      expect(result.results).toHaveLength(1);
      expect(result.results[0].name).toBe('Cambridge');
      expect(result.results[0].parties[0].partyCode).toBe('C');
    });

    it('should report error for lines with insufficient fields', () => {
      const content = 'Cambridge,9789';
      const result = parseElectionResults(content);

      expect(result.results).toHaveLength(0);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].line).toBe(1);
      expect(result.errors[0].error).toContain('insufficient fields');
    });

    it('should report error for empty constituency name', () => {
      const content = ',9789,C,8708,L';
      const result = parseElectionResults(content);

      expect(result.results).toHaveLength(0);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toContain('Empty constituency name');
    });

    it('should report error for invalid vote count', () => {
      const content = 'Cambridge,invalid,C,8708,L';
      const result = parseElectionResults(content);

      expect(result.results).toHaveLength(0);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toContain('Invalid vote count');
    });

    it('should report error for negative vote count', () => {
      const content = 'Cambridge,-100,C,8708,L';
      const result = parseElectionResults(content);

      expect(result.results).toHaveLength(0);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toContain('Invalid vote count');
    });

    it('should handle multiple parties correctly', () => {
      const content = 'Cambridge,9789,C,8708,L,410,LD,158,Ind,2054,UKIP,3416,G';
      const result = parseElectionResults(content);

      expect(result.errors).toHaveLength(0);
      expect(result.results).toHaveLength(1);
      expect(result.results[0].parties).toHaveLength(6);
    });

    it('should handle zero votes', () => {
      const content = 'Cambridge,0,C,8708,L';
      const result = parseElectionResults(content);

      expect(result.errors).toHaveLength(0);
      expect(result.results).toHaveLength(1);
      expect(result.results[0].parties[0].votes).toBe(0);
    });

    it('should handle large vote numbers', () => {
      const content = 'Cambridge,999999999,C,888888888,L';
      const result = parseElectionResults(content);

      expect(result.errors).toHaveLength(0);
      expect(result.results[0].parties[0].votes).toBe(999999999);
    });

    it('should handle mixed valid and invalid lines', () => {
      const content = `Cambridge,9789,C,8708,L
InvalidLine
Bedford,6643,C,5276,L`;

      const result = parseElectionResults(content);

      expect(result.results).toHaveLength(2);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].line).toBe(2);
    });

    it('should return empty results for empty input', () => {
      const result = parseElectionResults('');

      expect(result.results).toHaveLength(0);
      expect(result.errors).toHaveLength(0);
    });

    it('should handle Windows-style line endings', () => {
      const content = 'Cambridge,9789,C,8708,L\r\nBedford,6643,C,5276,L\r\n';
      const result = parseElectionResults(content);

      expect(result.errors).toHaveLength(0);
      expect(result.results).toHaveLength(2);
    });
  });

  describe('isValidPartyCode', () => {
    it('should accept valid party codes', () => {
      expect(isValidPartyCode('C')).toBe(true);
      expect(isValidPartyCode('L')).toBe(true);
      expect(isValidPartyCode('LD')).toBe(true);
      expect(isValidPartyCode('UKIP')).toBe(true);
      expect(isValidPartyCode('Ind')).toBe(true);
    });

    it('should reject empty party code', () => {
      expect(isValidPartyCode('')).toBe(false);
    });

    it('should reject party codes that are too long', () => {
      expect(isValidPartyCode('A'.repeat(51))).toBe(false);
    });

    it('should accept party codes at max length', () => {
      expect(isValidPartyCode('A'.repeat(50))).toBe(true);
    });
  });

  describe('isValidVotes', () => {
    it('should accept valid vote counts', () => {
      expect(isValidVotes(0)).toBe(true);
      expect(isValidVotes(1)).toBe(true);
      expect(isValidVotes(1000000)).toBe(true);
    });

    it('should reject negative votes', () => {
      expect(isValidVotes(-1)).toBe(false);
      expect(isValidVotes(-1000)).toBe(false);
    });

    it('should reject non-integer votes', () => {
      expect(isValidVotes(1.5)).toBe(false);
      expect(isValidVotes(0.1)).toBe(false);
    });

    it('should reject NaN', () => {
      expect(isValidVotes(NaN)).toBe(false);
    });

    it('should reject Infinity', () => {
      expect(isValidVotes(Infinity)).toBe(false);
    });
  });
});
