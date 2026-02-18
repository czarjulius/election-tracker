import { Request, Response } from 'express';
import { getTotalResults } from './results.service';

/**
 * Get aggregated national-level election results
 */
export async function getResults(req: Request, res: Response) {
  try {
    const results = await getTotalResults();

    res.json({
      success: true,
      data: {
        summary: {
          totalConstituencies: results.totalConstituencies,
          totalVotes: results.totalVotes,
        },
        votesByParty: results.totalVotesByParty,
        seatsByParty: results.mpsByParty,
      },
    });
  } catch (error: any) {
    console.error('Error fetching total results:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch total results',
      message: error.message,
    });
  }
}
