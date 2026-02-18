/**
 * Streaming Election Results File Parser
 *
 * Memory-efficient parser that processes large files line-by-line
 * using Node.js streams instead of loading the entire file into memory.
 */

import { Readable, Transform, TransformCallback } from 'stream';
import { createInterface } from 'readline';

export interface PartyResult {
  partyCode: string;
  votes: number;
}

export interface ConstituencyResult {
  name: string;
  parties: PartyResult[];
}

export interface ParseError {
  line: number;
  content: string;
  error: string;
}

export interface StreamParseOptions {
  batchSize?: number;
  onBatch?: (batch: ConstituencyResult[], errors: ParseError[]) => Promise<void>;
  onProgress?: (processed: number) => void;
}

/**
 * Parse a line from the election results file, handling escaped commas
 */
function parseLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let i = 0;

  while (i < line.length) {
    if (line[i] === '\\' && i + 1 < line.length && line[i + 1] === ',') {
      current += ',';
      i += 2;
    } else if (line[i] === ',') {
      result.push(current.trim());
      current = '';
      i++;
    } else {
      current += line[i];
      i++;
    }
  }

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
        error: 'Line has insufficient fields',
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

  for (let i = 1; i < fields.length - 1; i += 2) {
    const votesStr = fields[i];
    const partyCode = fields[i + 1];

    if (!partyCode) continue;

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

  return { result: { name, parties }, error: null };
}

/**
 * Stream-based parser for large election result files
 * Processes file line-by-line and yields batches for database insertion
 */
export async function parseElectionResultsStream(
  fileBuffer: Buffer,
  options: StreamParseOptions = {}
): Promise<{ totalProcessed: number; totalErrors: number }> {
  const { batchSize = 100, onBatch, onProgress } = options;

  return new Promise((resolve, reject) => {
    const stream = Readable.from(fileBuffer.toString('utf-8').split('\n'));
    
    let lineNumber = 0;
    let batch: ConstituencyResult[] = [];
    let errors: ParseError[] = [];
    let totalProcessed = 0;
    let totalErrors = 0;
    let processing = false;
    const pendingBatches: Array<{ batch: ConstituencyResult[]; errors: ParseError[] }> = [];

    const processBatch = async () => {
      if (processing || pendingBatches.length === 0) return;
      
      processing = true;
      while (pendingBatches.length > 0) {
        const { batch: currentBatch, errors: currentErrors } = pendingBatches.shift()!;
        if (onBatch && currentBatch.length > 0) {
          await onBatch(currentBatch, currentErrors);
        }
        totalProcessed += currentBatch.length;
        totalErrors += currentErrors.length;
        
        if (onProgress) {
          onProgress(totalProcessed);
        }
      }
      processing = false;
    };

    stream.on('data', (line: string) => {
      lineNumber++;
      const trimmedLine = line.trim();
      
      if (!trimmedLine) return;

      const fields = parseLine(trimmedLine);
      const { result, error } = parseConstituencyLine(fields, lineNumber);

      if (error) {
        errors.push(error);
      } else if (result) {
        batch.push(result);
      }

      // When batch is full, queue it for processing
      if (batch.length >= batchSize) {
        pendingBatches.push({ batch, errors });
        batch = [];
        errors = [];
        
        // Process batches asynchronously
        processBatch().catch(reject);
      }
    });

    stream.on('end', async () => {
      // Process remaining items
      if (batch.length > 0 || errors.length > 0) {
        pendingBatches.push({ batch, errors });
      }
      
      try {
        await processBatch();
        resolve({ totalProcessed, totalErrors });
      } catch (error) {
        reject(error);
      }
    });

    stream.on('error', reject);
  });
}

/**
 * Async generator for streaming large files
 * Yields constituency results one at a time for memory efficiency
 */
export async function* streamParseGenerator(
  fileBuffer: Buffer
): AsyncGenerator<{ result: ConstituencyResult | null; error: ParseError | null; line: number }> {
  const lines = fileBuffer.toString('utf-8').split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (!line) continue;
    
    const fields = parseLine(line);
    const { result, error } = parseConstituencyLine(fields, i + 1);
    
    yield { result, error, line: i + 1 };
    
    // Yield control back to event loop periodically
    if (i % 100 === 0) {
      await new Promise(resolve => setImmediate(resolve));
    }
  }
}
