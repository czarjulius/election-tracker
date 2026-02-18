// Constituencies Module Interfaces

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

export interface ConstituencyDetails {
  id: number;
  name: string;
  parties: PartyVoteResult[];
  totalVotes: number;
  winner: Winner | null;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ConstituenciesListResponse {
  success: boolean;
  count: number;
  data: ConstituencyDetails[];
  pagination: PaginatedResult<ConstituencyDetails>['pagination'];
}

export interface ConstituencyResponse {
  success: boolean;
  data: ConstituencyDetails;
}
