// Upload Module Interfaces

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

export interface ParseResult {
  results: ConstituencyResult[];
  errors: ParseError[];
}

export interface ImportResult {
  success: boolean;
  processed: number;
  created: number;
  updated: number;
  errors: string[];
}

export interface UploadResponse {
  success: boolean;
  message: string;
  stats: {
    totalLines?: number;
    validResults: number;
    parseErrors: number;
    constituenciesCreated: number;
    constituenciesUpdated: number;
  };
  errors?: string[];
}
