import { Op, fn, col } from 'sequelize';
import { sequelize, Constituency, PartyResult } from '../../db';
import {
  ConstituencyDetails,
  PartyVoteResult,
  PaginatedResult,
} from './constituencies.interface';

/**
 * Transform a Constituency with PartyResults into ConstituencyDetails
 */
function transformConstituencyDetails(
  constituency: Constituency & { partyResults?: PartyResult[] }
): ConstituencyDetails {
  const parties: PartyVoteResult[] = [];
  let totalVotes = 0;

  if (constituency.partyResults) {
    for (const pr of constituency.partyResults) {
      parties.push({
        partyCode: pr.partyCode,
        votes: pr.votes,
        percentage: 0,
      });
      totalVotes += pr.votes;
    }
  }

  // Calculate percentages
  if (totalVotes > 0) {
    for (const party of parties) {
      party.percentage = Number(((party.votes / totalVotes) * 100).toFixed(2));
    }
  }

  // Sort by votes descending
  parties.sort((a, b) => b.votes - a.votes);

  // Determine winner
  let winner: ConstituencyDetails['winner'] = null;
  if (parties.length > 0 && totalVotes > 0) {
    const topParty = parties[0];
    winner = {
      partyCode: topParty.partyCode,
      votes: topParty.votes,
      percentage: topParty.percentage,
    };
  }

  return {
    id: constituency.id,
    name: constituency.name,
    parties,
    totalVotes,
    winner,
  };
}

/**
 * Get all constituencies with their results (paginated)
 */
export async function getAllConstituencies(
  page: number = 1,
  limit: number = 9
): Promise<PaginatedResult<ConstituencyDetails>> {
  const offset = (page - 1) * limit;

  const { count, rows: constituencies } = await Constituency.findAndCountAll({
    include: [
      {
        model: PartyResult,
        as: 'partyResults',
      },
    ],
    order: [['name', 'ASC']],
    limit,
    offset,
    distinct: true,
  });

  const totalPages = Math.ceil(count / limit);

  return {
    data: constituencies.map((c: Constituency & { partyResults?: PartyResult[] }) =>
      transformConstituencyDetails(c as Constituency & { partyResults?: PartyResult[] })
    ),
    pagination: {
      page,
      limit,
      total: count,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

/**
 * Get a single constituency by ID or name
 */
export async function getConstituencyById(
  identifier: string | number
): Promise<ConstituencyDetails | null> {
  let whereClause: any;

  if (typeof identifier === 'number') {
    whereClause = { id: identifier };
  } else if (!isNaN(parseInt(identifier, 10))) {
    whereClause = { id: parseInt(identifier, 10) };
  } else {
    whereClause = sequelize.where(
      fn('LOWER', col('Constituency.name')),
      identifier.toLowerCase()
    );
  }

  const constituency = await Constituency.findOne({
    where: whereClause,
    include: [
      {
        model: PartyResult,
        as: 'partyResults',
      },
    ],
  });

  if (!constituency) {
    return null;
  }

  return transformConstituencyDetails(
    constituency as Constituency & { partyResults?: PartyResult[] }
  );
}

/**
 * Search constituencies by name (paginated)
 */
export async function searchConstituencies(
  searchTerm: string,
  page: number = 1,
  limit: number = 9
): Promise<PaginatedResult<ConstituencyDetails>> {
  const offset = (page - 1) * limit;

  const { count, rows: constituencies } = await Constituency.findAndCountAll({
    where: {
      name: {
        [Op.iLike]: `%${searchTerm}%`,
      },
    },
    include: [
      {
        model: PartyResult,
        as: 'partyResults',
      },
    ],
    order: [['name', 'ASC']],
    limit,
    offset,
    distinct: true,
  });

  const totalPages = Math.ceil(count / limit);

  return {
    data: constituencies.map((c: Constituency & { partyResults?: PartyResult[] }) =>
      transformConstituencyDetails(c as Constituency & { partyResults?: PartyResult[] })
    ),
    pagination: {
      page,
      limit,
      total: count,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}
