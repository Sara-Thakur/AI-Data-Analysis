import React from 'react';
import { motion } from 'framer-motion';

const DataTable = ({ data, columns }) => {
  if (!data || data.length === 0) return null;

  // Show only first 10 rows for preview
  const previewData = data.slice(0, 10);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="glass-card my-8"
    >
      <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center">
        <h3 className="font-semibold text-slate-200">Data Preview</h3>
        <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">
          showing 10 of {data.length} records
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-800/50">
              {columns.map((col) => (
                <th key={col} className="px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-700">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {previewData.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                {columns.map((col) => (
                  <td key={col} className="px-6 py-3 text-sm text-slate-300 whitespace-nowrap">
                    {typeof row[col] === 'object' ? JSON.stringify(row[col]) : String(row[col] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default DataTable;
