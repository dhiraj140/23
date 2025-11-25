import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X, Save, Upload } from 'lucide-react';
import { Candidate } from '../../types';
import * as storage from '../../services/storage';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const CandidateManager: React.FC = () => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [newCandidate, setNewCandidate] = useState({ name: '', party: '', symbol: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

  const loadCandidates = () => {
    setCandidates(storage.getCandidates());
  };

  useEffect(() => {
    loadCandidates();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCandidate.name || !newCandidate.party || !newCandidate.symbol) return;
    
    if (editingId) {
      // Edit Mode
      const existingCandidate = candidates.find(c => c.id === editingId);
      if (existingCandidate) {
        storage.updateCandidate({
          ...existingCandidate,
          name: newCandidate.name,
          party: newCandidate.party,
          symbol: newCandidate.symbol
        });
      }
      setEditingId(null);
    } else {
      // Add Mode
      storage.saveCandidate({
        id: Date.now().toString(),
        name: newCandidate.name,
        party: newCandidate.party,
        symbol: newCandidate.symbol
      });
    }
    
    setNewCandidate({ name: '', party: '', symbol: '' });
    loadCandidates();
  };

  const handleEdit = (candidate: Candidate) => {
    setNewCandidate({
      name: candidate.name,
      party: candidate.party,
      symbol: candidate.symbol
    });
    setEditingId(candidate.id);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this candidate?')) {
      storage.deleteCandidate(id);
      loadCandidates();
      if (editingId === id) handleCancelEdit();
    }
  };

  const handleCancelEdit = () => {
    setNewCandidate({ name: '', party: '', symbol: '' });
    setEditingId(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
      if (!validTypes.includes(file.type)) {
          alert("Invalid file type. Please upload a JPG, PNG, or GIF.");
          return;
      }
      if (file.size > 2000000) { // 2MB limit for local storage sanity
        alert("Image too large. Please use an image under 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCandidate(prev => ({ ...prev, symbol: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const isDataUrl = (str: string) => {
    return str && str.startsWith('data:');
  };

  const isImageOrUrl = (str: string) => {
    return str && (str.startsWith('http') || str.startsWith('data:'));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-4">
           <h3 className="text-lg font-semibold">{editingId ? 'Edit Candidate' : 'Add New Candidate'}</h3>
           {editingId && (
             <button onClick={handleCancelEdit} className="text-gray-500 hover:text-gray-700 flex items-center text-sm gap-1">
               <X size={16} /> Cancel
             </button>
           )}
        </div>
        
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-3">
            <Input 
                label="Candidate Name" 
                value={newCandidate.name} 
                onChange={(e) => setNewCandidate({...newCandidate, name: e.target.value})}
                placeholder="e.g. John Doe"
                required
            />
          </div>
          <div className="md:col-span-3">
            <Input 
                label="Party Name" 
                value={newCandidate.party} 
                onChange={(e) => setNewCandidate({...newCandidate, party: e.target.value})}
                placeholder="e.g. Progressive Party"
                required
            />
          </div>
           
          <div className="md:col-span-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Symbol (Emoji, URL or Upload)</label>
              <div className="flex gap-2 items-center">
                <div className="relative flex-1">
                    <input
                        className={`w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${isDataUrl(newCandidate.symbol) ? 'text-gray-500 italic bg-gray-50' : ''}`}
                        value={isDataUrl(newCandidate.symbol) ? "(Image File Selected)" : newCandidate.symbol}
                        onChange={(e) => {
                            if (!isDataUrl(newCandidate.symbol)) {
                                setNewCandidate({...newCandidate, symbol: e.target.value})
                            }
                        }}
                        readOnly={isDataUrl(newCandidate.symbol)}
                        placeholder="Enter Emoji or paste URL..."
                        required={!newCandidate.symbol}
                    />
                    {isDataUrl(newCandidate.symbol) && (
                        <button 
                            type="button"
                            onClick={() => setNewCandidate(prev => ({ ...prev, symbol: '' }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 p-1 rounded-full hover:bg-gray-100 transition-colors"
                            title="Remove Image"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
                 <label className="cursor-pointer flex items-center justify-center px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors h-[42px] min-w-[50px]" title="Upload Image">
                    <Upload size={18} className="text-gray-600" />
                    <input 
                        type="file" 
                        className="hidden" 
                        accept=".jpg,.jpeg,.png,.gif" 
                        onChange={handleFileChange} 
                    />
                 </label>
              </div>
              {newCandidate.symbol && (
                  <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                      <span>Preview:</span>
                      <div className="h-8 w-8 border rounded flex items-center justify-center bg-gray-50 overflow-hidden">
                          {isImageOrUrl(newCandidate.symbol) ? (
                              <img src={newCandidate.symbol} alt="prev" className="w-full h-full object-contain" />
                          ) : (
                              <span className="text-lg">{newCandidate.symbol}</span>
                          )}
                      </div>
                  </div>
              )}
          </div>

          <div className="md:col-span-2 pt-7">
            <Button type="submit" variant={editingId ? "primary" : "primary"} className="w-full h-[42px]">
                {editingId ? <><Save size={18} /> Update</> : <><Plus size={18} /> Add</>}
            </Button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Symbol</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Name</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Party</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Current Votes</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {candidates.map((c) => (
              <tr key={c.id} className={`hover:bg-gray-50 ${editingId === c.id ? 'bg-blue-50' : ''}`}>
                <td className="px-6 py-4">
                  <div className="w-12 h-12 flex items-center justify-center bg-gray-50 rounded border border-gray-100 overflow-hidden">
                      {isImageOrUrl(c.symbol) ? (
                        <img src={c.symbol} alt="symbol" className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-2xl">{c.symbol}</span>
                      )}
                  </div>
                </td>
                <td className="px-6 py-4 font-medium text-gray-900">{c.name}</td>
                <td className="px-6 py-4 text-gray-600">{c.party}</td>
                <td className="px-6 py-4 font-bold text-blue-600">{c.voteCount}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => handleEdit(c)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                      title="Edit Candidate"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(c.id)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      title="Delete Candidate"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {candidates.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No candidates added yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CandidateManager;