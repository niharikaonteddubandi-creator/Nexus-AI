import React, { useState } from 'react';
import { webLlmService } from '../services/webLlmService';
import { HardDrive, Download, CheckCircle, Loader2 } from 'lucide-react';

const availableModels = [
  { id: 'Phi-3-mini-4k-instruct-q4f16_1-MLC', name: 'Phi-3 Mini', ram: '2GB VRAM', type: 'General & Coding' },
  { id: 'Llama-3-8B-Instruct-q4f16_1-MLC', name: 'Llama 3 8B', ram: '6GB VRAM', type: 'Advanced Reasoning' },
  { id: 'gemma-2b-it-q4f16_1-MLC', name: 'Gemma 2B', ram: '2GB VRAM', type: 'Fast Responses' },
];

export default function ModelManager({ onModelReady }) {
  const [selectedModel, setSelectedModel] = useState(availableModels[0].id);
  const [status, setStatus] = useState('idle'); // idle, loading, ready
  const [progressText, setProgressText] = useState('');

  const loadModel = async () => {
    setStatus('loading');
    try {
      await webLlmService.initEngine(selectedModel, (progress) => {
        setProgressText(progress.text);
      });
      setStatus('ready');
      if (onModelReady) onModelReady();
    } catch (error) {
      console.error(error);
      setStatus('error');
      setProgressText('Failed to load model. Please ensure your browser supports WebGPU.');
    }
  };

  return (
    <div className="glass-panel p-6 max-w-2xl mx-auto mt-10">
      <div className="flex items-center gap-3 mb-6">
        <HardDrive className="text-primary w-6 h-6" />
        <h2 className="text-2xl font-semibold">Local AI Model Hub</h2>
      </div>
      
      <p className="text-slate-300 mb-6 text-sm">
        Select a model to download and run locally. Models are downloaded once and cached in your browser.
      </p>

      <div className="grid gap-4 mb-6">
        {availableModels.map((model) => (
          <div 
            key={model.id}
            onClick={() => status === 'idle' && setSelectedModel(model.id)}
            className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
              selectedModel === model.id 
                ? 'border-primary bg-primary/10' 
                : 'border-slate-700 bg-slate-800/50 hover:bg-slate-700/50'
            } ${status !== 'idle' ? 'opacity-50 pointer-events-none' : ''}`}
          >
            <div>
              <h3 className="font-semibold text-lg">{model.name}</h3>
              <p className="text-sm text-slate-400">{model.type}</p>
            </div>
            <div className="text-sm font-mono text-primary bg-primary/10 px-3 py-1 rounded-full">
              {model.ram}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        {status === 'idle' && (
          <button onClick={loadModel} className="primary-button flex items-center justify-center gap-2 w-full py-3">
            <Download className="w-5 h-5" /> Download & Initialize Model
          </button>
        )}
        
        {status === 'loading' && (
          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <div className="flex items-center gap-3 text-blue-400 mb-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="font-medium">Initializing Model...</span>
            </div>
            <p className="text-sm text-slate-400 font-mono break-all">{progressText}</p>
          </div>
        )}

        {status === 'ready' && (
          <div className="bg-green-900/30 border border-green-500/30 p-4 rounded-xl flex items-center gap-3 text-green-400">
            <CheckCircle className="w-6 h-6" />
            <div>
              <p className="font-semibold">Model is Ready!</p>
              <p className="text-sm text-green-500/80">Running completely locally on your device.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
