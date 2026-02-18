import { literal, fn, col } from 'sequelize';
import { sequelize, Constituency, PartyResult } from '../../db';
import { TotalResults } from './results.interface';

/**
 * Get aggregated national results
 */
export async function getTotalResults(): Promise<TotalResults> {
  // Get total votes by party
  const votesByParty = (await PartyResult.findAll({
    attributes: ['partyCode', [fn('SUM', col('votes')), 'totalVotes']],
    group: ['partyCode'],
    order: [[literal('SUM(votes)'), 'DESC']],
    raw: true,
  })) as unknown as { partyCode: string; totalVotes: string }[];

  // Get MPs (winners) by party using raw query for complex window function
  const mpsResult = (await sequelize.query(
    `
    WITH constituency_winners AS (
      SELECT 
        constituency_id,
        party_code,
        votes,
        ROW_NUMBER() OVER (PARTITION BY constituency_id ORDER BY votes DESC) as rank
      FROM party_results
    )
    SELECT 
      party_code as "partyCode",
      COUNT(*) as "mps"
    FROM constituency_winners
    WHERE rank = 1
    GROUP BY party_code
    ORDER BY "mps" DESC
  `,
    { type: 'SELECT' }
  )) as { partyCode: string; mps: string }[];

  // Get total counts
  const totalConstituencies = await Constituency.count();
  const totalVotesResult = (await PartyResult.sum('votes')) || 0;

  return {
    totalVotesByParty: votesByParty.map((row) => ({
      partyCode: row.partyCode,
      totalVotes: parseInt(String(row.totalVotes), 10),
    })),
    mpsByParty: mpsResult.map((row) => ({
      partyCode: row.partyCode,
      mps: parseInt(String(row.mps), 10),
    })),
    totalConstituencies,
    totalVotes: totalVotesResult,
  };
}
