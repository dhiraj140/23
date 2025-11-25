import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { Download, Bot } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Candidate } from '../../types';
import * as storage from '../../services/storage';
import { generateElectionReport } from '../../services/geminiService';
import { Button } from '../ui/Button';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6366F1'];

const ResultsDashboard: React.FC = () => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  useEffect(() => {
    const load = () => setCandidates(storage.getCandidates());
    load();
    const interval = setInterval(load, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleDownloadPDF = async () => {
    const element = document.getElementById('results-content');
    if (!element) return;

    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('election-results.pdf');
  };

  const handleAIAnalysis = async () => {
    setIsGeneratingReport(true);
    const report = await generateElectionReport(candidates);
    setAiReport(report);
    setIsGeneratingReport(false);
  };

  const sortedCandidates = [...candidates].sort((a, b) => b.voteCount - a.voteCount);
  const totalVotes = candidates.reduce((acc, c) => acc + c.voteCount, 0);

  const isUrl = (str: string) => {
    return str.startsWith('http') || str.startsWith('data:');
  };

  // Custom label for Pie Chart
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
  
    return percent > 0 ? (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    ) : null;
  };

  return (
    <div className="space-y-6" id="results-content">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Live Election Results</h2>
          <p className="text-gray-500 text-sm">Total Votes Cast: {totalVotes}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleAIAnalysis} disabled={isGeneratingReport}>
            <Bot size={18} /> {isGeneratingReport ? 'Analyzing...' : 'AI Insights'}
          </Button>
          <Button onClick={handleDownloadPDF}>
            <Download size={18} /> Download PDF
          </Button>
        </div>
      </div>

      {/* AI Report Section */}
      {aiReport && (
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100 animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
             <Bot className="text-indigo-600" />
             <h3 className="font-bold text-indigo-900">Gemini AI Analysis</h3>
          </div>
          <p className="text-indigo-900/80 leading-relaxed whitespace-pre-wrap font-medium">{aiReport}</p>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Charts */}
        <div className="space-y-6">
          {/* Bar Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-[400px]">
            <h3 className="text-lg font-semibold mb-6 text-center">Vote Count</h3>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={candidates as any[]} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip 
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="voteCount" radius={[4, 4, 0, 0]}>
                  {candidates.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-[400px]">
             <h3 className="text-lg font-semibold mb-2 text-center">Vote Distribution</h3>
             <ResponsiveContainer width="100%" height="90%">
                <PieChart>
                  <Pie
                    data={candidates as any[]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="voteCount"
                    nameKey="name"
                  >
                    {candidates.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: Leaderboard */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-full">
          <h3 className="text-lg font-semibold mb-4">Leaderboard</h3>
          <div className="space-y-4">
            {sortedCandidates.map((candidate, idx) => (
              <div key={candidate.id} className="flex items-center p-4 bg-gray-50 rounded-lg relative overflow-hidden transition-all hover:shadow-md">
                <div 
                  className="absolute left-0 top-0 bottom-0 bg-blue-100 opacity-50 transition-all duration-1000"
                  style={{ width: `${totalVotes > 0 ? (candidate.voteCount / totalVotes) * 100 : 0}%` }}
                />
                <div className="relative z-10 flex items-center w-full">
                  <div className="w-8 font-bold text-gray-400">#{idx + 1}</div>
                  {isUrl(candidate.symbol) ? (
                    <div className="w-12 h-12 mr-4 flex items-center justify-center bg-white rounded-md border border-gray-200 p-1">
                        <img src={candidate.symbol} alt="sym" className="max-w-full max-h-full object-contain" />
                    </div>
                  ) : (
                    <span className="text-3xl mr-4">{candidate.symbol}</span>
                  )}
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">{candidate.name}</h4>
                    <p className="text-sm text-gray-500">{candidate.party}</p>
                  </div>
                  <div className="text-right">
                    <span className="block text-2xl font-bold text-blue-600">{candidate.voteCount}</span>
                    <span className="text-xs text-gray-500">
                      {totalVotes > 0 ? ((candidate.voteCount / totalVotes) * 100).toFixed(1) : 0}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {sortedCandidates.length === 0 && (
              <div className="text-center py-10 text-gray-400">No candidates found</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsDashboard;