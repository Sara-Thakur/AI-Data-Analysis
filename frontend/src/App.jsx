import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CSVUploader from './components/CSVUploader';
import DataTable from './components/DataTable';
import ChatInterface from './components/ChatInterface';
import ChartRenderer from './components/ChartRenderer';
import InsightCard from './components/InsightCard';
import { Database, LayoutDashboard, BrainCircuit, Terminal, Settings, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

function App() {
  const [csvData, setCsvData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);

  const handleDataLoaded = (data, cols) => {
    setCsvData(data);
    setColumns(cols);
    setAnalysisResult(null);
    setChatHistory([]);
    fetchSuggestions(cols, data.slice(0, 5));
  };

  const fetchSuggestions = async (cols, rows) => {
    try {
      const resp = await axios.post(`${API_BASE}/suggest`, { columns: cols, sampleData: rows });
      setSuggestions(resp.data.suggestions);
    } catch (err) {
      console.error('Failed to fetch suggestions', err);
      setSuggestions(['Show top categories', 'Show trends', 'Summarize dataset']);
    }
  };

  const handleAnalysis = async (query) => {
    if (!csvData.length) return;
    
    setIsLoading(true);
    setChatHistory(prev => [...prev, { type: 'user', content: query }]);

    try {
      const resp = await axios.post(`${API_BASE}/analyze`, {
        query,
        data: csvData,
        columns: columns
      });

      setAnalysisResult(resp.data);
      setChatHistory(prev => [...prev, { type: 'ai', content: resp.data.insight }]);
    } catch (err) {
      console.error('Analysis failed', err);
      setAnalysisResult({
        error: true,
        insight: err.response?.data?.error || 'Failed to connect to AI server. Please ensure the backend is running with a valid API key.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans selection:bg-primary-500/30">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 bg-slate-900/50 backdrop-blur-md hidden lg:flex flex-col p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
            <BrainCircuit size={24} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white leading-tight">Labmentix AI</h1>
            <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">Analytics Pro</span>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem icon={<LayoutDashboard size={20} />} label="Dashboard" active />
          <SidebarItem icon={<Database size={20} />} label="Dataset" />
          <SidebarItem icon={<Terminal size={20} />} label="AI Logs" />
          <SidebarItem icon={<Settings size={20} />} label="Settings" />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800 space-y-4">
          <div className="bg-slate-800/50 p-4 rounded-xl">
            <p className="text-xs text-slate-400 mb-2">Current Model</p>
            <p className="text-sm font-semibold text-slate-200">Gemini 1.5 Flash</p>
          </div>
          <SidebarItem icon={<LogOut size={20} />} label="Logout" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24">
        <header className="px-8 py-6 border-b border-slate-800 sticky top-0 bg-slate-950/80 backdrop-blur-md z-20 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Interactive Data Analysis</h2>
          <div className="flex items-center gap-4">
             <button className="text-slate-400 hover:text-white transition-colors">
               <Database size={20} />
             </button>
             <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700"></div>
          </div>
        </header>

        <div className="max-w-6xl mx-auto p-8">
          {!csvData.length ? (
            <div className="py-20 flex flex-col items-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center mb-12"
              >
                <h1 className="text-5xl font-extrabold text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                  Transform Data into Insights.
                </h1>
                <p className="text-slate-400 text-lg max-w-xl mx-auto">
                  Upload your CSV and use natural language to visualize your metrics. 
                  Powered by advanced generative AI for real-time analysis.
                </p>
              </motion.div>
              <CSVUploader onDataLoaded={handleDataLoaded} />
            </div>
          ) : (
            <div className="space-y-8">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-between items-center"
              >
                <div>
                  <h3 className="text-2xl font-bold text-white">Active Dataset</h3>
                  <p className="text-slate-400">Processing {csvData.length} records with {columns.length} features</p>
                </div>
                <button 
                  onClick={() => setCsvData([])}
                  className="btn-secondary"
                >
                  Change Dataset
                </button>
              </motion.div>

              <DataTable data={csvData} columns={columns} />

              <AnimatePresence mode="wait">
                {analysisResult && (
                  <motion.div
                    key={JSON.stringify(analysisResult)}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-6"
                  >
                    {!analysisResult.error ? (
                      <>
                        <ChartRenderer 
                          type={analysisResult.chartType}
                          data={analysisResult.chartData}
                          title={analysisResult.title}
                          description={analysisResult.description}
                        />
                        <InsightCard insight={analysisResult.insight} />
                      </>
                    ) : (
                      <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl">
                        <p className="text-red-400 font-medium">{analysisResult.insight}</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {csvData.length > 0 && (
          <ChatInterface 
            onQuery={handleAnalysis} 
            isLoading={isLoading} 
            suggestions={suggestions}
          />
        )}
      </main>
    </div>
  );
}

const SidebarItem = ({ icon, label, active = false }) => (
  <button className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
    active 
      ? 'bg-primary-600/10 text-primary-400 shadow-[inset_0_0_20px_rgba(14,165,233,0.05)] border border-primary-500/20' 
      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
  }`}>
    {icon}
    <span className="font-semibold">{label}</span>
  </button>
);

export default App;
