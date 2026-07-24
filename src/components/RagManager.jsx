import React, { useState } from 'react';
import { UploadCloud, FileText, Loader2, CheckCircle, Database } from 'lucide-react';
import { ragService } from '../services/ragService';

export default function RagManager() {
  const [files, setFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressText, setProgressText] = useState('');

  const handleFileUpload = async (e) => {
    const uploadedFiles = Array.from(e.target.files);
    if (uploadedFiles.length === 0) return;

    setIsProcessing(true);
    setProgressText('Initializing local embedding model...');

    for (const file of uploadedFiles) {
      setFiles(prev => [...prev, { name: file.name, status: 'processing' }]);
      try {
        await ragService.processDocument(file, (progress) => {
          if (progress.status === 'downloading') {
            setProgressText(`Downloading embedding model: ${Math.round(progress.progress || 0)}%`);
          } else {
            setProgressText('Extracting and embedding text...');
          }
        });
        
        setFiles(prev => prev.map(f => f.name === file.name ? { ...f, status: 'ready' } : f));
      } catch (error) {
        console.error(error);
        setFiles(prev => prev.map(f => f.name === file.name ? { ...f, status: 'error' } : f));
      }
    }
    setIsProcessing(false);
  };

  return (
    <div className="glass-panel p-4 mb-6">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
        <Database className="w-4 h-4" /> Knowledge Base
      </h3>
      
      <p className="text-xs text-slate-400 mb-4">
        Upload PDF textbooks or notes. The AI will learn them instantly and privately.
      </p>
      
      <div className="space-y-3 mb-4">
        {files.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No documents uploaded.</p>
        ) : (
          files.map((f, i) => (
            <div key={i} className={`text-xs p-2 rounded border flex items-center gap-2 ${
              f.status === 'processing' ? 'bg-blue-900/30 border-blue-700 text-blue-300' :
              'bg-green-900/30 border-green-700 text-green-300'
            }`}>
              {f.status === 'processing' ? <Loader2 className="w-3 h-3 animate-spin" /> : 
               <CheckCircle className="w-3 h-3" />}
              <span className="truncate flex-1">{f.name}</span>
            </div>
          ))
        )}
      </div>

      {isProcessing ? (
        <div className="w-full text-center p-3 text-xs text-blue-400 bg-blue-900/20 rounded-xl border border-blue-500/30">
          <Loader2 className="w-4 h-4 animate-spin mx-auto mb-1" />
          {progressText}
        </div>
      ) : (
        <label className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-slate-600 rounded-xl hover:border-primary hover:bg-primary/5 cursor-pointer transition-colors text-sm text-slate-400 hover:text-primary">
          <UploadCloud className="w-4 h-4" /> Upload PDF
          <input type="file" accept=".pdf" className="hidden" multiple onChange={handleFileUpload} />
        </label>
      )}
    </div>
  );
}
