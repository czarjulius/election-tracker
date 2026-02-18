import { Op } from 'sequelize';
import { sequelize, Constituency, PartyResult } from '../../db';
import { ParseResult, ImportResult, ConstituencyResult, ParseError } from './upload.interface';

// Batch size for bulk operations - prevents memory overload
const BATCH_SIZE = 100;

/**
 * Import election results using optimized batch processing
 * Uses bulkCreate with updateOnDuplicate for efficient upserts
 */
export async function importElectionResults(
  parseResult: ParseResult
): Promise<ImportResult> {
  const result: ImportResult = {
    success: true,
    processed: 0,
    created: 0,
    updated: 0,
    errors: parseResult.errors.map((e) => `Line ${e.line}: ${e.error}`),
  };

  try {
    // Process constituencies in batches
    const constituencies = parseResult.results;
    
    for (let i = 0; i < constituencies.length; i += BATCH_SIZE) {
      const batch = constituencies.slice(i, i + BATCH_SIZE);
      const batchResult = await processBatch(batch);
      
      result.processed += batchResult.processed;
      result.created += batchResult.created;
      result.updated += batchResult.updated;
      result.errors.push(...batchResult.errors);
      
      // Yield to event loop to prevent blocking
      await new Promise(resolve => setImmediate(resolve));
    }
  } catch (error: any) {
    result.success = false;
    result.errors.push(`Import failed: ${error.message}`);
  }

  return result;
}

/**
 * Process a batch of constituencies with bulk operations
 */
async function processBatch(
  batch: ConstituencyResult[]
): Promise<Omit<ImportResult, 'success'>> {
  const result = { processed: 0, created: 0, updated: 0, errors: [] as string[] };
  
  const transaction = await sequelize.transaction();
  
  try {
    // Bulk upsert constituencies
    const constituencyData = batch.map(c => ({ name: c.name }));
    
    await Constituency.bulkCreate(constituencyData, {
      updateOnDuplicate: ['name'],
      transaction,
    });

    // Query for the actual IDs (bulkCreate doesn't return IDs for updated records)
    const constituencyNames = batch.map(c => c.name);
    const existingConstituencies = await Constituency.findAll({
      where: { name: constituencyNames },
      attributes: ['id', 'name'],
      transaction,
    });

    // Create a map for quick lookup
    const nameToIdMap = new Map<string, number>();
    for (const c of existingConstituencies) {
      nameToIdMap.set(c.name, c.id);
    }

    // Prepare party results for bulk insert
    const partyResultData: Array<{
      constituencyId: number;
      partyCode: string;
      votes: number;
    }> = [];

    for (const constituencyResult of batch) {
      const constituencyId = nameToIdMap.get(constituencyResult.name);
      
      if (!constituencyId) {
        result.errors.push(`Could not find constituency: ${constituencyResult.name}`);
        continue;
      }

      for (const party of constituencyResult.parties) {
        partyResultData.push({
          constituencyId,
          partyCode: party.partyCode,
          votes: party.votes,
        });
      }
      
      result.processed++;
    }

    // Bulk upsert party results
    if (partyResultData.length > 0) {
      await PartyResult.bulkCreate(partyResultData, {
        updateOnDuplicate: ['votes'],
        transaction,
      });
    }

    await transaction.commit();
    
    // Estimate created vs updated (accurate tracking would require additional queries)
    result.created = result.processed;
    
  } catch (error: any) {
    await transaction.rollback();
    result.errors.push(`Batch processing failed: ${error.message}`);
  }

  return result;
}

/**
 * Stream-based import for very large files
 * Processes file in chunks to avoid memory issues
 */
export async function importElectionResultsStreaming(
  fileBuffer: Buffer,
  onProgress?: (stats: { processed: number; errors: number }) => void
): Promise<ImportResult> {
  const { parseElectionResultsStream } = await import('../../helpers/streamParser');
  
  const result: ImportResult = {
    success: true,
    processed: 0,
    created: 0,
    updated: 0,
    errors: [],
  };

  try {
    const { totalProcessed, totalErrors } = await parseElectionResultsStream(fileBuffer, {
      batchSize: BATCH_SIZE,
      onBatch: async (batch, errors) => {
        // Add parse errors
        result.errors.push(...errors.map(e => `Line ${e.line}: ${e.error}`));
        
        // Process batch
        const batchResult = await processBatch(batch);
        result.processed += batchResult.processed;
        result.created += batchResult.created;
        result.errors.push(...batchResult.errors);
      },
      onProgress: (processed) => {
        if (onProgress) {
          onProgress({ processed, errors: result.errors.length });
        }
      },
    });

    result.processed = totalProcessed;
    
  } catch (error: any) {
    result.success = false;
    result.errors.push(`Streaming import failed: ${error.message}`);
  }

  return result;
}

/**
 * Clear all election data (useful for testing)
 */
export async function clearAllData(): Promise<void> {
  await PartyResult.destroy({ where: {}, truncate: true, cascade: true });
  await Constituency.destroy({ where: {}, truncate: true, cascade: true });
}

