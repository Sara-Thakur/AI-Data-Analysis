import React, { useState, useCallback } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import Papa from 'papaparse';
import { motion, AnimatePresence } from 'framer-motion';

const CSVUploader = ({ onDataLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState('');

  const handleFile = (file) => {
    if (!file) return;
    
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please upload a valid CSV file');
      return;
    }

    setFileName(file.name);
    setError(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setError('Error parsing CSV file');
          console.error(results.errors);
        } else {
          onDataLoaded(results.data, results.meta.fields);
        }
      },
    });
  };

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative group cursor-pointer transition-all duration-300 rounded-2xl border-2 border-dashed p-10 flex flex-col items-center justify-center
          ${isDragging 
            ? 'border-primary-500 bg-primary-500/10' 
            : 'border-slate-700 bg-slate-900/50 hover:border-slate-500 hover:bg-slate-800/50'
          }`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => document.getElementById('file-upload').click()}
      >
        <input
          id="file-upload"
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />

        <div className={`p-4 rounded-full mb-4 transition-transform duration-500 group-hover:scale-110
          ${fileName ? 'bg-green-500/20 text-green-400' : 'bg-primary-500/20 text-primary-400'}`}>
          {fileName ? <CheckCircle2 size={32} /> : <Upload size={32} />}
        </div>

        <h3 className="text-xl font-semibold mb-2">
          {fileName ? 'Data Loaded Successfully' : 'Upload your CSV Data'}
        </h3>
        <p className="text-slate-400 text-center max-w-sm mb-4">
          {fileName 
            ? `Analyzed: ${fileName}` 
            : 'Drag and drop your file here, or click to browse. Let the AI analyze your data.'}
        </p>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2 text-red-400 mt-2"
            >
              <AlertCircle size={16} />
              <span className="text-sm">{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {fileName && (
          <div className="flex gap-2 items-center text-xs text-slate-500 mt-2 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
            <FileText size={12} />
            <span>Click to replace file</span>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default CSVUploader;
