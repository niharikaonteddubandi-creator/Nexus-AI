import React, { useState } from 'react';
import ModelManager from './components/ModelManager';
import ChatBox from './components/ChatBox';
import RagManager from './components/RagManager';
import { Cpu, Plus, MessageSquare } from 'lucide-react';

function App() {
  const [isModelReady, setIsModelReady] = useState(false);
  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem('nexus_sessions');
    if (saved) {
      try { return JSON.parse(saved); } catch(e) { return [{ id: 'default', title: 'New Chat' }]; }
    }
    return [{ id: 'default', title: 'New Chat' }];
  });
  const [activeSessionId, setActiveSessionId] = useState(sessions[0].id);

  React.useEffect(() => {
    localStorage.setItem('nexus_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const createNewChat = () => {
    const newId = Date.now().toString();
    setSessions(prev => [{ id: newId, title: 'New Chat' }, ...prev]);
    setActiveSessionId(newId);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <header className="max-w-5xl mx-auto mb-8 flex items-center gap-3">
        <div className="bg-primary/20 p-2 rounded-xl border border-primary/30">
          <Cpu className="text-primary w-8 h-8" />
        </div>
        <div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
            Nexus AI
          </h1>
          <p className="text-sm text-slate-400">Local Engineering Assistant</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto">
        {!isModelReady ? (
          <ModelManager onModelReady={() => setIsModelReady(true)} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1 glass-panel p-4 h-[600px] overflow-y-auto hidden lg:block">
              <RagManager />
              
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" /> Chats
                </h3>
                <button onClick={createNewChat} className="text-primary hover:text-blue-300 p-1.5 bg-primary/10 hover:bg-primary/20 rounded-md transition-colors" title="New Chat">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                {sessions.map((s) => (
                  <button 
                    key={s.id} 
                    onClick={() => setActiveSessionId(s.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors text-sm border flex items-center gap-2 truncate ${
                      activeSessionId === s.id 
                        ? 'bg-primary/20 border-primary/50 text-blue-100 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
                        : 'bg-slate-800/30 hover:bg-slate-800/80 border-slate-700/50 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${activeSessionId === s.id ? 'text-primary' : 'text-slate-500'}`} />
                    <span className="truncate">{s.title}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-3">
              <ChatBox sessionId={activeSessionId} onUpdateTitle={(title) => {
                setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, title } : s));
              }} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
