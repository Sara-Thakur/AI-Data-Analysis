import React, { useState, useRef, useEffect } from 'react';
import { Send, Hash, Sparkles, Loader2, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ChatInterface = ({ onQuery, isLoading, suggestions = [] }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;
    onQuery(query);
    setQuery('');
  };

  const handleSuggestion = (s) => {
    if (isLoading) return;
    onQuery(s);
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 sticky bottom-8 z-10">
      <div className="flex flex-wrap gap-2 mb-4 justify-center">
        <AnimatePresence>
          {suggestions.map((s, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => handleSuggestion(s)}
              className="px-3 py-1.5 bg-slate-800/80 hover:bg-primary-500/20 hover:text-primary-300 border border-slate-700 hover:border-primary-500/50 rounded-full text-xs text-slate-400 transition-all duration-200 backdrop-blur-sm"
            >
              {s}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      <div className="glass shadow-2xl rounded-2xl p-2 border border-slate-700/50">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="flex-1 relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary-500 transition-colors">
              <Sparkles size={20} />
            </div>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything about your data... (e.g., 'Show top 5 categories by value')"
              disabled={isLoading}
              className="w-full bg-slate-900/50 border-none rounded-xl pl-12 pr-4 py-4 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-primary-500/50 focus:outline-none transition-all disabled:opacity-50"
            />
          </div>
          <button
            type="submit"
            disabled={!query.trim() || isLoading}
            className="btn-primary px-6 rounded-xl disabled:opacity-50 disabled:hover:bg-primary-600 transition-all"
          >
            {isLoading ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
