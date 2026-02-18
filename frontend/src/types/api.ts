// API Response Types

export interface PartyVoteResult {
  partyCode: string;
  votes: number;
  percentage: number;
}

export interface Winner {
  partyCode: string;
  votes: number;
  percentage: number;
}

export interface Constituency {
  id: number;
  name: string;
  parties: PartyVoteResult[];
  totalVotes: number;
  winner: Winner | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ConstituenciesResponse {
  success: boolean;
  count: number;
  data: Constituency[];
  pagination: Pagination;
}

export interface ConstituencyResponse {
  success: boolean;
  data: Constituency;
}

export interface VotesByParty {
  partyCode: string;
  totalVotes: number;
}

export interface SeatsByParty {
  partyCode: string;
  mps: number;
}

export interface TotalResultsResponse {
  success: boolean;
  data: {
    summary: {
      totalConstituencies: number;
      totalVotes: number;
    };
    votesByParty: VotesByParty[];
    seatsByParty: SeatsByParty[];
  };
}

export interface UploadResponse {
  success: boolean;
  message: string;
  stats: {
    totalLines: number;
    validResults: number;
    parseErrors: number;
    constituenciesCreated: number;
    constituenciesUpdated: number;
  };
  errors?: string[];
}
