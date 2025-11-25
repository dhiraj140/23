import React, { useState, useEffect } from 'react';
import { LogOut, Users, UserPlus, PlayCircle, StopCircle, RefreshCw, BarChart3, Settings, Home } from 'lucide-react';
import { ElectionSettings, Candidate, Voter, Vote } from '../../types';
import * as storage from '../../services/storage';
import { Button } from '../ui/Button';
import CandidateManager from './CandidateManager';
import VoterManager from './VoterManager';
import ResultsDashboard from './ResultsDashboard';

interface AdminDashboardProps {
  onLogout: () => void;
}

type Tab = 'dashboard' | 'candidates' | 'voters' | 'results';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [settings, setSettings] = useState<ElectionSettings>(storage.getSettings());
  const [stats, setStats] = useState({
    totalCandidates: 0,
    totalVoters: 0,
    votesCast: 0
  });

  const refreshData = () => {
    const s = storage.getSettings();
    setSettings(s);
    setStats({
      totalCandidates: storage.getCandidates().length,
      totalVoters: storage.getVoters().length,
      votesCast: storage.getVoters().filter(v => v.hasVoted).length
    });
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 2000); // Live update
    return () => clearInterval(interval);
  }, []);

  const handleStartElection = () => {
    // Directly start without confirm to avoid blocking issues
    const newSettings: ElectionSettings = { status: 'STARTED' };
    storage.updateSettings(newSettings);
    setSettings(newSettings); // Optimistic update
    refreshData();
  };

  const handleStopElection = () => {
    // Directly stop without confirm to avoid blocking issues
    const newSettings: ElectionSettings = { status: 'STOPPED' };
    storage.updateSettings(newSettings);
    setSettings(newSettings); // Optimistic update
    refreshData();
  };

  const handleReset = () => {
    if (confirm('DANGER: This will delete all votes and reset voter status. Are you sure?')) {
      storage.resetElection();
      refreshData();
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col hidden md:flex">
        <div className="p-6">
          <h1 className="text-xl font-bold tracking-wider">SECURE<span className="text-blue-400">VOTE</span></h1>
          <p className="text-xs text-gray-400 mt-1">Admin Control Unit</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          <SidebarItem icon={<Settings size={20} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <SidebarItem icon={<Users size={20} />} label="Candidates" active={activeTab === 'candidates'} onClick={() => setActiveTab('candidates')} />
          <SidebarItem icon={<UserPlus size={20} />} label="Voters" active={activeTab === 'voters'} onClick={() => setActiveTab('voters')} />
          <SidebarItem icon={<BarChart3 size={20} />} label="Live Results" active={activeTab === 'results'} onClick={() => setActiveTab('results')} />
        </nav>

        <div className="p-4 border-t border-slate-700">
          <button onClick={onLogout} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors w-full p-2">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
         {/* Mobile Menu & Top Nav */}
         <div className="md:hidden flex justify-between items-center mb-6">
            <h1 className="text-xl font-bold text-gray-800">Admin Panel</h1>
            <button onClick={onLogout} className="p-2 bg-gray-200 rounded-full">
               <LogOut size={20} />
            </button>
         </div>

         {/* Desktop Top Right Home Button */}
         <div className="absolute top-6 right-6 hidden md:block">
            <button 
              onClick={onLogout} 
              className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg shadow-sm hover:bg-gray-50 border border-gray-200 transition-colors"
              title="Return to Home"
            >
              <Home size={18} />
              <span>Home</span>
            </button>
         </div>

        <div className="max-w-6xl mx-auto mt-2 md:mt-0">
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <h2 className="text-2xl font-bold text-gray-800">Election Controls</h2>
                <div className={`px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 ${settings.status === 'STARTED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  <span className={`w-3 h-3 rounded-full ${settings.status === 'STARTED' ? 'bg-green-600 animate-pulse' : 'bg-red-600'}`}></span>
                  Status: {settings.status}
                </div>
              </header>

              {/* Status Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatusCard title="Total Candidates" value={stats.totalCandidates} icon={<Users className="text-blue-500" />} />
                <StatusCard title="Registered Voters" value={stats.totalVoters} icon={<UserPlus className="text-purple-500" />} />
                <StatusCard title="Votes Cast" value={stats.votesCast} icon={<BarChart3 className="text-green-500" />} />
              </div>

              {/* Control Panel */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Election Actions</h3>
                <div className="flex flex-wrap gap-4">
                  {settings.status === 'STOPPED' ? (
                    <Button onClick={handleStartElection} variant="success" className="w-full md:w-auto">
                      <PlayCircle size={20} /> Start Election
                    </Button>
                  ) : (
                    <Button onClick={handleStopElection} variant="danger" className="w-full md:w-auto">
                      <StopCircle size={20} /> Stop Election
                    </Button>
                  )}
                  
                  <Button onClick={handleReset} variant="secondary" className="w-full md:w-auto ml-auto">
                    <RefreshCw size={20} /> Reset All Data
                  </Button>
                </div>
                <p className="mt-4 text-sm text-gray-500">
                  <span className="font-semibold text-red-500">Warning:</span> Resetting data cannot be undone. It clears all votes and sets all voters to 'Not Voted'.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'candidates' && <CandidateManager />}
          {activeTab === 'voters' && <VoterManager />}
          {activeTab === 'results' && <ResultsDashboard />}
        </div>
      </main>
    </div>
  );
};

const SidebarItem: React.FC<{ icon: React.ReactNode; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
      active ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

const StatusCard: React.FC<{ title: string; value: number; icon: React.ReactNode }> = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
    </div>
    <div className="p-3 bg-gray-50 rounded-lg">{icon}</div>
  </div>
);

export default AdminDashboard;