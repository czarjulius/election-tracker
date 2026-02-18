import { Request, Response } from 'express';
import {
  getAllConstituencies,
  getConstituencyById,
  searchConstituencies,
} from './constituencies.service';

/**
 * Get all constituencies (paginated)
 * Supports search via query parameter
 */
export async function getConstituencies(req: Request, res: Response) {
  try {
    const { search, page } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);

    let result;
    if (search && typeof search === 'string') {
      result = await searchConstituencies(search, pageNum);
    } else {
      result = await getAllConstituencies(pageNum);
    }

    res.json({
      success: true,
      count: result.data.length,
      ...result,
    });
  } catch (error: any) {
    console.error('Error fetching constituencies:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch constituencies',
      message: error.message,
    });
  }
}

/**
 * Get a single constituency by ID or name
 */
export async function getConstituency(req: Request, res: Response) {
  try {
    const { identifier } = req.params;
    const constituency = await getConstituencyById(identifier);

    if (!constituency) {
      return res.status(404).json({
        success: false,
        error: 'Constituency not found',
      });
    }

    res.json({
      success: true,
      data: constituency,
    });
  } catch (error: any) {
    console.error('Error fetching constituency:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch constituency',
      message: error.message,
    });
  }
}
