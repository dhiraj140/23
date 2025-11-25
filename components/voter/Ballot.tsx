import React, { useState, useEffect } from 'react';
import { Candidate, Voter } from '../../types';
import * as storage from '../../services/storage';
import { Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface BallotProps {
  voter: Voter;
  onVoteSuccess: () => void;
}

const Ballot: React.FC<BallotProps> = ({ voter, onVoteSuccess }) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [candidateToConfirm, setCandidateToConfirm] = useState<Candidate | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setCandidates(storage.getCandidates());
  }, []);

  const initiateVote = (candidate: Candidate) => {
    if (isSubmitting) return;
    setCandidateToConfirm(candidate);
  };

  const confirmVote = () => {
    if (!candidateToConfirm) return;
    const candidateId = candidateToConfirm.id;
    setCandidateToConfirm(null);
    
    // UI Feedback: Show button as pressed/loading immediately
    setIsSubmitting(true);
    setSelectedCandidate(candidateId);
      
    // Simulate EVM processing delay (Light ON -> Process -> Beep)
    setTimeout(() => {
      try {
        // Critical: Try to cast the vote in the backend/storage
        storage.castVote(voter.voterId, candidateId);
        
        // If successful (no error thrown), proceed to success page
        onVoteSuccess();
      } catch (error: any) {
        // Error Handling: If election is stopped or voter invalid
        console.error("Vote Submission Error:", error);
        
        // Display clear alert to the voter
        alert(error.message || "Vote failed. Please check election status with the admin.");
        
        // Reset UI state so the user isn't stuck
        setIsSubmitting(false);
        setSelectedCandidate(null);
      }
    }, 2000); // 2 second delay for authentic EVM feel
  };

  const isUrl = (str: string) => {
    return str.startsWith('http') || str.startsWith('data:');
  };

  return (
    <div className="min-h-screen bg-gray-200 p-4 md:p-8 flex flex-col items-center relative">
      
      {/* Confirmation Modal */}
      {candidateToConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center">
            <div className="mx-auto w-24 h-24 bg-gray-50 rounded-lg flex items-center justify-center mb-4 overflow-hidden border border-gray-100 p-2">
               {isUrl(candidateToConfirm.symbol) ? (
                  <img src={candidateToConfirm.symbol} alt="symbol" className="w-full h-full object-contain" />
               ) : (
                  <span className="text-5xl">{candidateToConfirm.symbol}</span>
               )}
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Your Vote</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to vote for <br/>
              <span className="font-bold text-gray-800 text-lg">{candidateToConfirm.name}</span>?
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setCandidateToConfirm(null)}
                className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmVote}
                className="flex-1 px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg"
              >
                Yes, Vote
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-4xl w-full bg-white rounded-xl shadow-2xl overflow-hidden border-4 border-gray-300">
        {/* EVM Header */}
        <div className="bg-gray-800 text-white p-4 flex justify-between items-center border-b-4 border-gray-600">
          <div>
            <h1 className="text-xl font-bold tracking-widest">ELECTRONIC VOTING UNIT</h1>
            <p className="text-xs text-gray-400">Unit ID: EVM-001 | Voter: {voter.name}</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-bold text-green-400">Ready</span>
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
            </div>
            <button 
                onClick={() => navigate('/')} 
                className="p-2 hover:bg-gray-700 rounded-full transition-colors text-gray-400 hover:text-white"
                title="Exit Voting"
            >
                <Home size={20} />
            </button>
          </div>
        </div>

        {/* Ballot Paper Area */}
        <div className="divide-y-2 divide-gray-300">
          <div className="grid grid-cols-12 bg-gray-100 text-gray-600 font-bold text-xs uppercase py-2 px-4 border-b-2 border-gray-300">
            <div className="col-span-1 text-center">No.</div>
            <div className="col-span-5">Candidate Name</div>
            <div className="col-span-2 text-center">Symbol</div>
            <div className="col-span-2 text-center">Lamp</div>
            <div className="col-span-2 text-center">Button</div>
          </div>

          {candidates.length === 0 ? (
             <div className="p-8 text-center text-gray-500 font-medium">No candidates available. Contact Admin.</div>
          ) : candidates.map((candidate, index) => {
            const isSelected = selectedCandidate === candidate.id;
            
            return (
              <div key={candidate.id} className="grid grid-cols-12 items-center py-4 px-4 bg-white min-h-[100px]">
                {/* Number */}
                <div className="col-span-1 text-center font-bold text-xl text-gray-400">
                  {index + 1}
                </div>

                {/* Candidate Info */}
                <div className="col-span-5 border-r-2 border-gray-100 pr-4">
                  <h2 className="text-xl font-bold text-gray-900">{candidate.name}</h2>
                  <p className="text-sm text-gray-500 font-medium uppercase">{candidate.party}</p>
                </div>

                {/* Symbol */}
                <div className="col-span-2 flex justify-center items-center border-r-2 border-gray-100 p-2">
                   {isUrl(candidate.symbol) ? (
                      <img src={candidate.symbol} alt="symbol" className="w-16 h-16 object-contain" />
                   ) : (
                      <div className="text-5xl drop-shadow-sm">{candidate.symbol}</div>
                   )}
                </div>

                {/* LED Indicator - Turns Green when selected */}
                <div className="col-span-2 flex justify-center items-center">
                  <div className={`w-6 h-6 rounded-full border-2 border-gray-300 transition-all duration-200 ${isSelected ? 'bg-green-500 shadow-[0_0_15px_#22c55e]' : 'bg-gray-800'}`}></div>
                </div>

                {/* VOTE Button */}
                <div className="col-span-2 flex justify-center">
                  <button
                    onClick={() => initiateVote(candidate)}
                    disabled={isSubmitting}
                    className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-lg shadow-lg transform active:scale-95 transition-all flex items-center justify-center border-b-4 border-blue-900 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-4 w-32 h-16 text-xl tracking-wider"
                    aria-label={`Vote for ${candidate.name}`}
                  >
                    VOTE
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-gray-100 p-4 text-center text-xs text-gray-500 border-t border-gray-300">
          SECURE ELECTRONIC VOTING SYSTEM • DO NOT TAMPER
        </div>
      </div>
    </div>
  );
};

export default Ballot;