import React, { useState, useEffect } from 'react';
import { ViewState, Voter } from './types';
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Home, ShieldCheck } from 'lucide-react';

// Components
import AdminDashboard from './components/admin/AdminDashboard';
import VoterLogin from './components/voter/VoterLogin';
import Ballot from './components/voter/Ballot';
import Success from './components/voter/Success';
import { Input } from './components/ui/Input';
import { Button } from './components/ui/Button';

// Auth Wrapper for Admin
const AdminLogin = ({ onLogin }: { onLogin: () => void }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') {
      onLogin();
    } else {
      setError('Invalid Credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4 relative">
      <button 
        onClick={() => navigate('/')} 
        className="absolute top-6 right-6 p-2 text-gray-400 hover:text-white transition-colors bg-gray-800 rounded-full hover:bg-gray-700"
        title="Back to Home"
      >
        <Home size={24} />
      </button>
      <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Admin Access</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="password"
            placeholder="Enter Password (admin123)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error}
          />
          <Button type="submit" className="w-full">Login</Button>
        </form>
        <p className="text-center mt-4 text-xs text-gray-400">Secure Admin Portal</p>
      </div>
    </div>
  );
};

// Landing Page
const HomePage = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-4 relative">
      
      {/* Admin Panel Button - Top Left */}
      <button 
        onClick={() => navigate('/admin/login')}
        className="absolute top-6 left-6 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white rounded-lg font-medium text-sm transition-all flex items-center gap-2"
      >
        <ShieldCheck size={16} />
        Admin Panel
      </button>

      <div className="text-center space-y-8 max-w-2xl">
        <div>
          <h1 className="text-5xl font-extrabold tracking-tight mb-2">SecureVote</h1>
          <p className="text-xl text-blue-100">Next Generation Electronic Voting System</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => navigate('/voter/login')}
            className="px-8 py-4 bg-white text-blue-600 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all w-full sm:w-auto min-w-[200px]"
          >
            I am a Voter
          </button>
        </div>
      </div>
      <footer className="absolute bottom-4 text-blue-200 text-sm">
        © 2024 SecureVote Systems
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [currentVoter, setCurrentVoter] = useState<Voter | null>(null);

  // Protected Route Wrapper
  const AdminRoute = ({ children }: { children: React.ReactElement }) => {
    return isAdminAuthenticated ? children : <Navigate to="/admin/login" />;
  };

  const VoterRoute = ({ children }: { children: React.ReactElement }) => {
    return currentVoter ? children : <Navigate to="/voter/login" />;
  };

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        
        {/* Admin Flow */}
        <Route 
          path="/admin/login" 
          element={
            isAdminAuthenticated ? <Navigate to="/admin/dashboard" /> : <AdminLogin onLogin={() => setIsAdminAuthenticated(true)} />
          } 
        />
        <Route 
          path="/admin/dashboard" 
          element={
            <AdminRoute>
              <AdminDashboard onLogout={() => setIsAdminAuthenticated(false)} />
            </AdminRoute>
          } 
        />

        {/* Voter Flow */}
        <Route 
          path="/voter/login" 
          element={
            <VoterLogin onLoginSuccess={(voter) => {
              setCurrentVoter(voter);
              window.location.hash = '#/voter/ballot';
            }} />
          } 
        />
        <Route 
          path="/voter/ballot" 
          element={
            <VoterRoute>
              <Ballot voter={currentVoter!} onVoteSuccess={() => window.location.hash = '#/voter/success'} />
            </VoterRoute>
          } 
        />
        <Route 
          path="/voter/success" 
          element={
            <Success onReturnHome={() => {
              setCurrentVoter(null);
              window.location.hash = '#/';
            }} />
          } 
        />
      </Routes>
    </HashRouter>
  );
};

export default App;