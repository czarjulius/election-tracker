/**
 * Election Results File Parser
 *
 * Handles parsing of election result files where:
 * - Each line represents a constituency
 * - Format: constituency_name,votes1,party1,votes2,party2,...
 * - Commas within constituency names are escaped with \,
 */

export interface PartyResult {
  partyCode: string;
  votes: number;
}

export interface ConstituencyResult {
  name: string;
  parties: PartyResult[];
}

export interface ParseResult {
  results: ConstituencyResult[];
  errors: ParseError[];
}

export interface ParseError {
  line: number;
  content: string;
  error: string;
}

/**
 * Parse a line from the election results file, handling escaped commas
 * Commas within constituency names are escaped as \,
 */
function parseLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let i = 0;

  while (i < line.length) {
    if (line[i] === '\\' && i + 1 < line.length && line[i + 1] === ',') {
      // Escaped comma - part of the value
      current += ',';
      i += 2;
    } else if (line[i] === ',') {
      // Field separator
      result.push(current.trim());
      current = '';
      i++;
    } else {
      current += line[i];
      i++;
    }
  }

  // Don't forget the last field
  if (current.length > 0 || line.endsWith(',')) {
    result.push(current.trim());
  }

  return result;
}

/**
 * Parse a single line into a ConstituencyResult
 */
function parseConstituencyLine(
  fields: string[],
  lineNumber: number
): { result: ConstituencyResult | null; error: ParseError | null } {
  if (fields.length < 3) {
    return {
      result: null,
      error: {
        line: lineNumber,
        content: fields.join(','),
        error:
          'Line has insufficient fields (need at least constituency name and one party result)',
      },
    };
  }

  const name = fields[0];
  if (!name) {
    return {
      result: null,
      error: {
        line: lineNumber,
        content: fields.join(','),
        error: 'Empty constituency name',
      },
    };
  }

  const parties: PartyResult[] = [];

  // Process pairs of votes and party codes
  // Format: votes1,party1,votes2,party2,...
  for (let i = 1; i < fields.length - 1; i += 2) {
    const votesStr = fields[i];
    const partyCode = fields[i + 1];

    if (!partyCode) {
      continue; // Skip incomplete pairs
    }

    const votes = parseInt(votesStr, 10);
    if (isNaN(votes) || votes < 0) {
      return {
        result: null,
        error: {
          line: lineNumber,
          content: fields.join(','),
          error: `Invalid vote count '${votesStr}' for party ${partyCode}`,
        },
      };
    }

    parties.push({ partyCode: partyCode.trim(), votes });
  }

  if (parties.length === 0) {
    return {
      result: null,
      error: {
        line: lineNumber,
        content: fields.join(','),
        error: 'No valid party results found',
      },
    };
  }

  return {
    result: { name, parties },
    error: null,
  };
}

/**
 * Parse an entire election results file
 */
export function parseElectionResults(fileContent: string): ParseResult {
  const lines = fileContent.split('\n');
  const results: ConstituencyResult[] = [];
  const errors: ParseError[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Skip empty lines
    if (!line) {
      continue;
    }

    const fields = parseLine(line);
    const { result, error } = parseConstituencyLine(fields, i + 1);

    if (error) {
      errors.push(error);
    } else if (result) {
      results.push(result);
    }
  }

  return { results, errors };
}

/**
 * Validate a party code (basic validation)
 */
export function isValidPartyCode(code: string): boolean {
  return code.length > 0 && code.length <= 50;
}

/**
 * Validate votes count
 */
export function isValidVotes(votes: number): boolean {
  return Number.isInteger(votes) && votes >= 0;
}
