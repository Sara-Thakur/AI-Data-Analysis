import React from 'react';
import { Lightbulb, Info, TrendingUp, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

const InsightCard = ({ insight, type = 'general' }) => {
  if (!insight) return null;

  const getIcon = () => {
    switch (type) {
      case 'trend': return <TrendingUp className="text-blue-400" />;
      case 'alert': return <AlertTriangle className="text-amber-400" />;
      case 'tip': return <Lightbulb className="text-yellow-400" />;
      default: return <Info className="text-primary-400" />;
    }
  };

  const getBg = () => {
    switch (type) {
      case 'trend': return 'bg-blue-500/10 border-blue-500/20';
      case 'alert': return 'bg-amber-500/10 border-amber-500/20';
      case 'tip': return 'bg-yellow-500/10 border-yellow-500/20';
      default: return 'bg-primary-500/10 border-primary-500/20';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`p-6 rounded-2xl border flex gap-4 my-6 items-start ${getBg()}`}
    >
      <div className="mt-1">{getIcon()}</div>
      <div>
        <h4 className="font-bold text-slate-100 mb-1">AI Analyst Insight</h4>
        <p className="text-slate-300 leading-relaxed">{insight}</p>
      </div>
    </motion.div>
  );
};

export default InsightCard;
