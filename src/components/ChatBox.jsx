import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Send, User, Bot, StopCircle, Trash2 } from 'lucide-react';
import { webLlmService } from '../services/webLlmService';
import { ragService } from '../services/ragService';

export default function ChatBox({ sessionId = 'default', onUpdateTitle }) {
  const [messages, setMessages] = useState([]);

  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const saved = localStorage.getItem(`nexus_chat_${sessionId}`);
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        setMessages([]);
      }
    } else {
      if (sessionId === 'default') {
        const old = localStorage.getItem('nexus_chat_history');
        if (old) {
          try { setMessages(JSON.parse(old)); return; } catch (e) {}
        }
      }
      setMessages([]);
    }
  }, [sessionId]);

  useEffect(() => {
    const messagesToSave = messages.filter(m => !m.isLoading);
    localStorage.setItem(`nexus_chat_${sessionId}`, JSON.stringify(messagesToSave));
  }, [messages, sessionId]);

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear your chat history?')) {
      setMessages([]);
      localStorage.removeItem(`nexus_chat_${sessionId}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isGenerating) return;

    const userText = input.trim();
    const userMessage = { role: 'user', content: userText };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsGenerating(true);

    if (messages.length === 0 && onUpdateTitle) {
      const title = userText.length > 25 ? userText.substring(0, 25) + '...' : userText;
      onUpdateTitle(title);
    }

    try {
      // Show immediate feedback
      setMessages(prev => [...prev, { role: 'assistant', content: 'Thinking', isLoading: true }]);

      // 1. Search Knowledge Base (RAG)
      let systemPrompt = "You are a helpful engineering assistant.";
      const relevantDocs = await ragService.search(userText);
      
      if (relevantDocs && relevantDocs.length > 0) {
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].content = 'Reading knowledge base';
          return newMessages;
        });
        const contextText = relevantDocs.map(d => d.text).join('\n\n');
        systemPrompt = `You are an engineering assistant. Use the following context from the user's uploaded textbooks/notes to answer their question. If the answer is not in the context, just answer normally.\n\nContext:\n${contextText}`;
      }

      const cleanMessages = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const history = [
        { role: 'system', content: systemPrompt },
        ...cleanMessages, 
        userMessage
      ];

      let isFirstChunk = true;
      await webLlmService.generateResponse(history, (chunk) => {
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].content = chunk;
          if (isFirstChunk) {
            newMessages[newMessages.length - 1].isLoading = false;
            isFirstChunk = false;
          }
          return newMessages;
        });
      });

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: '**Error:** Failed to generate response.' }]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] glass-panel overflow-hidden relative">
      {messages.length > 0 && (
        <button 
          onClick={clearHistory}
          className="absolute top-2 right-4 p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors z-10"
          title="Clear History"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
      
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <Bot className="w-16 h-16 mb-4 opacity-50" />
            <h3 className="text-xl font-medium mb-2">How can I help you?</h3>
            <p className="text-sm text-center max-w-sm">
              Try asking an engineering question, solving a math problem, or debugging some code.
            </p>
          </div>
        )}
        
        {messages.map((msg, index) => (
          <div key={index} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-1">
                <Bot className="w-5 h-5 text-primary" />
              </div>
            )}
            
            <div className={`max-w-[80%] p-4 ${msg.role === 'user' ? 'message-user' : 'message-bot'}`}>
              <div className="prose prose-invert prose-p:leading-relaxed max-w-none">
                {msg.isLoading ? (
                  <div className="flex items-center gap-3 text-slate-300">
                    <span className="text-sm italic font-medium">{msg.content}</span>
                    <div className="typing-indicator">
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                    </div>
                  </div>
                ) : (
                  <ReactMarkdown 
                    remarkPlugins={[remarkMath]} 
                    rehypePlugins={[rehypeKatex]}
                  >
                    {msg.content}
                  </ReactMarkdown>
                )}
              </div>
            </div>

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0 mt-1">
                <User className="w-5 h-5 text-blue-200" />
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-slate-900/50 border-t border-slate-700">
        <form onSubmit={handleSubmit} className="relative flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Type your engineering question..."
            className="w-full bg-slate-800 border border-slate-600 rounded-xl py-3 px-4 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none min-h-[52px] max-h-32"
            rows="1"
          />
          <button 
            type="submit" 
            disabled={!input.trim() || isGenerating}
            className="primary-button h-[52px] w-[52px] flex items-center justify-center rounded-xl disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            {isGenerating ? <StopCircle className="w-6 h-6" /> : <Send className="w-5 h-5" />}
          </button>
        </form>
      </div>
    </div>
  );
}
