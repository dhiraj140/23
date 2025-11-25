import { Candidate, Voter, Vote, ElectionSettings } from '../types';

const STORAGE_KEYS = {
  CANDIDATES: 'sv_candidates',
  VOTERS: 'sv_voters',
  VOTES: 'sv_votes',
  SETTINGS: 'sv_settings',
};

// --- Initialization ---

const initialCandidates: Candidate[] = [
  { id: '1', name: 'John Doe', party: 'Progressive Alliance', symbol: '🦅', voteCount: 0 },
  { id: '2', name: 'Jane Smith', party: 'Liberty Union', symbol: '🗽', voteCount: 0 },
  { id: '3', name: 'Robert Brown', party: 'Green Future', symbol: '🌳', voteCount: 0 },
];

const initialVoters: Voter[] = [
  { voterId: 'V1001', name: 'Alice Johnson', hasVoted: false },
  { voterId: 'V1002', name: 'Bob Williams', hasVoted: false },
  { voterId: 'V1003', name: 'Charlie Davis', hasVoted: false },
];

const initialSettings: ElectionSettings = {
  status: 'STOPPED',
};

// Ensure data exists
if (!localStorage.getItem(STORAGE_KEYS.CANDIDATES)) {
  localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(initialCandidates));
}
if (!localStorage.getItem(STORAGE_KEYS.VOTERS)) {
  localStorage.setItem(STORAGE_KEYS.VOTERS, JSON.stringify(initialVoters));
}
if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(initialSettings));
}
if (!localStorage.getItem(STORAGE_KEYS.VOTES)) {
  localStorage.setItem(STORAGE_KEYS.VOTES, JSON.stringify([]));
}

// --- API Simulation Methods ---

export const getCandidates = (): Candidate[] => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.CANDIDATES) || '[]');
};

export const saveCandidate = (candidate: Omit<Candidate, 'voteCount'>) => {
  const current = getCandidates();
  const newCandidate: Candidate = { ...candidate, voteCount: 0 };
  localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify([...current, newCandidate]));
  return newCandidate;
};

export const updateCandidate = (candidate: Candidate) => {
  const candidates = getCandidates();
  const index = candidates.findIndex(c => c.id === candidate.id);
  if (index !== -1) {
    candidates[index] = candidate;
    localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(candidates));
  }
};

export const deleteCandidate = (id: string) => {
  const candidates = getCandidates().filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(candidates));
};

export const getVoters = (): Voter[] => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.VOTERS) || '[]');
};

export const saveVoter = (voter: Omit<Voter, 'hasVoted'>) => {
  const current = getVoters();
  if (current.some(v => v.voterId === voter.voterId)) {
    throw new Error('Voter ID already exists');
  }
  const newVoter: Voter = { ...voter, hasVoted: false };
  localStorage.setItem(STORAGE_KEYS.VOTERS, JSON.stringify([...current, newVoter]));
  return newVoter;
};

export const getSettings = (): ElectionSettings => {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || JSON.stringify(initialSettings));
    if (!s.status) s.status = 'STOPPED';
    return s;
  } catch (e) {
    return initialSettings;
  }
};

export const updateSettings = (settings: ElectionSettings) => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  return settings;
};

export const resetElection = () => {
  // Reset vote counts
  const candidates = getCandidates().map(c => ({ ...c, voteCount: 0 }));
  localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(candidates));
  
  // Reset voters status
  const voters = getVoters().map(v => ({ ...v, hasVoted: false }));
  localStorage.setItem(STORAGE_KEYS.VOTERS, JSON.stringify(voters));

  // Clear votes
  localStorage.setItem(STORAGE_KEYS.VOTES, JSON.stringify([]));

  // Stop election
  updateSettings({ status: 'STOPPED' });
};

export const verifyVoter = (voterId: string): { success: boolean; message?: string; voter?: Voter } => {
  const cleanId = voterId.trim();
  if (!cleanId) {
    return { success: false, message: 'Please enter a Voter ID.' };
  }

  const settings = getSettings();
  if (settings.status === 'STOPPED') {
    return { success: false, message: 'Election Not Started.' };
  }

  const voters = getVoters();
  let voter = voters.find(v => v.voterId === cleanId);

  // Auto-register logic: If voter ID is new, allow it (Open Election Mode)
  if (!voter) {
    voter = {
      voterId: cleanId,
      name: `Voter ${cleanId}`, 
      hasVoted: false
    };
    localStorage.setItem(STORAGE_KEYS.VOTERS, JSON.stringify([...voters, voter]));
  }

  if (voter.hasVoted) {
    return { success: false, message: 'You have already voted.' };
  }

  return { success: true, voter };
};

export const castVote = (voterId: string, candidateId: string) => {
  const settings = getSettings();
  if (settings.status === 'STOPPED') throw new Error("Election is closed. Voting has been stopped.");

  const voters = getVoters();
  // Ensure we match using strict comparison, assuming IDs were stored trimmed
  const voterIndex = voters.findIndex(v => v.voterId === voterId);
  
  if (voterIndex === -1) throw new Error("Voter not found in registry.");
  if (voters[voterIndex].hasVoted) throw new Error("You have already voted.");

  // Mark voter as voted
  voters[voterIndex].hasVoted = true;
  localStorage.setItem(STORAGE_KEYS.VOTERS, JSON.stringify(voters));

  // Increment candidate count
  const candidates = getCandidates();
  const candidateIndex = candidates.findIndex(c => c.id === candidateId);
  if (candidateIndex !== -1) {
    candidates[candidateIndex].voteCount += 1;
    localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(candidates));
  }

  // Record vote log
  const votes = JSON.parse(localStorage.getItem(STORAGE_KEYS.VOTES) || '[]');
  const newVote: Vote = {
    id: Date.now().toString(),
    voterId,
    candidateId,
    timestamp: new Date().toISOString()
  };
  localStorage.setItem(STORAGE_KEYS.VOTES, JSON.stringify([...votes, newVote]));

  return true;
};

export const getVoteLogs = (): Vote[] => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.VOTES) || '[]');
};