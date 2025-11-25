import React, { useState, useEffect } from 'react';
import { Plus, CheckCircle, XCircle } from 'lucide-react';
import { Voter } from '../../types';
import * as storage from '../../services/storage';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const VoterManager: React.FC = () => {
  const [voters, setVoters] = useState<Voter[]>([]);
  const [newVoter, setNewVoter] = useState({ voterId: '', name: '' });
  const [error, setError] = useState('');

  const loadVoters = () => {
    setVoters(storage.getVoters());
  };

  useEffect(() => {
    loadVoters();
  }, []);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      storage.saveVoter({
        voterId: newVoter.voterId,
        name: newVoter.name
      });
      setNewVoter({ voterId: '', name: '' });
      loadVoters();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Register New Voter</h3>
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <Input 
            label="Voter ID" 
            value={newVoter.voterId} 
            onChange={(e) => setNewVoter({...newVoter, voterId: e.target.value})}
            placeholder="Unique ID (e.g., V123)"
            required
            error={error}
          />
          <Input 
            label="Full Name" 
            value={newVoter.name} 
            onChange={(e) => setNewVoter({...newVoter, name: e.target.value})}
            placeholder="e.g. Alice Smith"
            required
          />
          <Button type="submit">
            <Plus size={18} /> Register Voter
          </Button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="max-h-[500px] overflow-y-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Voter ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {voters.map((v) => (
                <tr key={v.voterId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-gray-600">{v.voterId}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{v.name}</td>
                  <td className="px-6 py-4">
                    {v.hasVoted ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
                        <CheckCircle size={14} /> Voted
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-medium">
                        <XCircle size={14} /> Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VoterManager;