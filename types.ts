export interface Candidate {
  id: string;
  name: string;
  party: string;
  symbol: string; // Emoji or URL
  voteCount: number;
}

export interface Voter {
  voterId: string;
  name: string;
  hasVoted: boolean;
}

export interface Vote {
  id: string;
  voterId: string;
  candidateId: string;
  timestamp: string;
}

export interface ElectionSettings {
  status: 'STOPPED' | 'STARTED';
}

export interface AuthState {
  isAuthenticated: boolean;
  role: 'admin' | 'voter' | null;
  currentVoter?: Voter;
}

export enum ViewState {
  HOME = 'HOME',
  ADMIN_LOGIN = 'ADMIN_LOGIN',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  VOTER_LOGIN = 'VOTER_LOGIN',
  VOTER_BALLOT = 'VOTER_BALLOT',
  VOTER_SUCCESS = 'VOTER_SUCCESS',
}