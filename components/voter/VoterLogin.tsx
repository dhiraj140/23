import React, { useState } from 'react';
import { Vote, ArrowRight, Lock, Home } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import * as storage from '../../services/storage';
import { Voter } from '../../types';
import { useNavigate } from 'react-router-dom';

interface VoterLoginProps {
  onLoginSuccess: (voter: Voter) => void;
}

const VoterLogin: React.FC<VoterLoginProps> = ({ onLoginSuccess }) => {
  const [voterId, setVoterId] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanId = voterId.trim();
    if (!cleanId) {
      setError("Please enter a valid Voter ID");
      return;
    }

    const result = storage.verifyVoter(cleanId);
    
    if (!result.success) {
      setError(result.message || 'Verification failed');
    } else if (result.voter) {
      onLoginSuccess(result.voter);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 relative">
      <button 
        onClick={() => navigate('/')} 
        className="absolute top-6 right-6 p-2 text-gray-500 hover:text-blue-600 transition-colors bg-white rounded-full shadow-sm hover:shadow-md border border-gray-100"
        title="Back to Home"
      >
        <Home size={24} />
      </button>

      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-blue-600 p-8 text-center">
          <div className="mx-auto bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
            <Vote className="text-white w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-white">Voter Identification</h1>
          <p className="text-blue-100 mt-2">Enter your secure ID to proceed</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleVerify} className="space-y-6">
            <Input
              label="Voter ID Number"
              placeholder="e.g. V1001"
              value={voterId}
              onChange={(e) => setVoterId(e.target.value)}
              error={error}
              className="text-lg tracking-widest uppercase"
            />
            
            <Button type="submit" className="w-full py-3 text-lg">
              Verify & Proceed <ArrowRight size={20} />
            </Button>
          </form>

          <div className="mt-8 flex items-center justify-center gap-2 text-gray-400 text-sm">
            <Lock size={14} />
            <span>Secure Election System v1.0</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoterLogin;