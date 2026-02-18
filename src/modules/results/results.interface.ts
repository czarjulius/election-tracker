// Results Module Interfaces

export interface VotesByParty {
  partyCode: string;
  totalVotes: number;
}

export interface SeatsByParty {
  partyCode: string;
  mps: number;
}

export interface TotalResults {
  totalVotesByParty: VotesByParty[];
  mpsByParty: SeatsByParty[];
  totalConstituencies: number;
  totalVotes: number;
}

export interface ResultsResponse {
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
