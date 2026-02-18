import { Request, Response } from 'express';
import { parseElectionResults } from '../../helpers/parser';
import { importElectionResults, importElectionResultsStreaming, clearAllData } from './upload.service';

// File size threshold for streaming processing (5MB)
const STREAMING_THRESHOLD = 5 * 1024 * 1024;

/**
 * Upload and process an election results file
 * Automatically uses streaming for large files (>5MB)
 */
export async function uploadFile(req: Request, res: Response) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded',
      });
    }

    const fileSize = req.file.buffer.length;
    const useStreaming = fileSize > STREAMING_THRESHOLD;

    let importResult;
    let parseErrorCount = 0;
    let validResultCount = 0;

    if (useStreaming) {
      // Use streaming for large files to prevent memory issues
      console.log(`Processing large file (${(fileSize / 1024 / 1024).toFixed(2)}MB) with streaming...`);
      
      importResult = await importElectionResultsStreaming(req.file.buffer, (stats) => {
        // Log progress for large files
        if (stats.processed % 1000 === 0) {
          console.log(`Processed ${stats.processed} constituencies...`);
        }
      });
      
      validResultCount = importResult.processed;
      parseErrorCount = importResult.errors.filter(e => e.startsWith('Line')).length;
      
    } else {
      // Use regular parsing for smaller files
      const fileContent = req.file.buffer.toString('utf-8');
      const parseResult = parseElectionResults(fileContent);

      if (parseResult.results.length === 0 && parseResult.errors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Failed to parse file - no valid results found',
          parseErrors: parseResult.errors,
        });
      }

      importResult = await importElectionResults(parseResult);
      validResultCount = parseResult.results.length;
      parseErrorCount = parseResult.errors.length;
    }

    res.json({
      success: importResult.success,
      message: importResult.success
        ? 'File processed successfully'
        : 'File processed with errors',
      stats: {
        fileSize: `${(fileSize / 1024).toFixed(2)}KB`,
        processingMode: useStreaming ? 'streaming' : 'standard',
        validResults: validResultCount,
        parseErrors: parseErrorCount,
        constituenciesCreated: importResult.created,
        constituenciesUpdated: importResult.updated,
      },
      errors: importResult.errors.length > 0 ? importResult.errors.slice(0, 100) : undefined, // Limit error output
      hasMoreErrors: importResult.errors.length > 100,
    });
  } catch (error: any) {
    console.error('Error processing upload:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process file',
      message: error.message,
    });
  }
}

/**
 * Upload election results as raw text in the request body
 */
export async function uploadText(req: Request, res: Response) {
  try {
    const { data } = req.body;

    if (!data || typeof data !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'No data provided. Send data in the "data" field.',
      });
    }

    // Parse the content
    const parseResult = parseElectionResults(data);

    if (parseResult.results.length === 0 && parseResult.errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Failed to parse data - no valid results found',
        parseErrors: parseResult.errors,
      });
    }

    // Import results into database
    const importResult = await importElectionResults(parseResult);

    res.json({
      success: importResult.success,
      message: importResult.success
        ? 'Data processed successfully'
        : 'Data processed with errors',
      stats: {
        validResults: parseResult.results.length,
        parseErrors: parseResult.errors.length,
        constituenciesCreated: importResult.created,
        constituenciesUpdated: importResult.updated,
      },
      errors: importResult.errors.length > 0 ? importResult.errors : undefined,
    });
  } catch (error: any) {
    console.error('Error processing text upload:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process data',
      message: error.message,
    });
  }
}

/**
 * Clear all election data (for testing purposes)
 */
export async function clearData(req: Request, res: Response) {
  try {
    await clearAllData();
    res.json({
      success: true,
      message: 'All election data cleared',
    });
  } catch (error: any) {
    console.error('Error clearing data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to clear data',
      message: error.message,
    });
  }
}
