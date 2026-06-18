/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { MessageSquareCode, Send, X, Bot, User, CornerDownLeft, Sparkles, Loader2 } from 'lucide-react';
import { apiService } from '../apiService';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function AiConcierge() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Warm greetings! I am your virtual AI Guide for Bella Vista Retreat. 🌲 I am here to help answer pricing questions, check policy schedules, describe local peak walking hikes or guide you to book the perfect suite. How can I delight you today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      // Send message history to Express Gemini backend
      const historyToSend = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content
      }));

      const res = await apiService.sendAiChat(historyToSend);
      
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: res.response
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error: any) {
      console.error("AI Assistant response failed", error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Pardon me, I had a brief issue matching with our cloud services. Please feel free to call our direct line at +1 (555) 234-5678 or try asking me again in a moment! 🌲"
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div id="ai-concierge-root" className="fixed bottom-6 right-6 z-50 font-sans">
      
      {/* Closed Launcher Button */}
      {!isOpen && (
        <button
          id="btn-ai-launcher"
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-800 text-white shadow-xl shadow-amber-950/20 hover:bg-amber-900 transition-all hover:scale-105 active:scale-95 group relative border border-amber-700/50 cursor-pointer"
        >
          <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500 text-[9px] font-bold text-stone-950 px-1 items-center justify-center font-mono">AI</span>
          </span>
          <MessageSquareCode className="h-6 w-6" />
        </button>
      )}

      {/* Chat Window Dialog */}
      {isOpen && (
        <div id="ai-chat-window" className="flex flex-col h-[500px] w-[360px] sm:w-[400px] rounded-2xl bg-white border border-stone-200/80 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300">
          
          {/* Header */}
          <div className="bg-stone-900 px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-700 text-white shadow-inner">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white tracking-wide flex items-center gap-1.5 font-display">
                  Mountain Concierge
                  <Sparkles className="h-3.5 w-3.5 text-amber-400 fill-amber-400 animate-pulse shrink-0" />
                </h4>
                <p className="text-[10px] text-stone-400 font-mono tracking-wider uppercase flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Gemini-Powered Host
                </p>
              </div>
            </div>
            
            <button
              id="btn-close-ai-chat"
              onClick={() => setIsOpen(false)}
              className="text-stone-400 hover:text-white rounded-lg p-1 transition-colors hover:bg-stone-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Logs Area */}
          <div 
            id="chat-messages-container"
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-5 space-y-4 bg-stone-50/50"
          >
            {messages.map((m) => (
              <div
                id={`chat-msg-${m.id}`}
                key={m.id}
                className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar Icon */}
                <div className={`flex h-7 w-7 shrink-0 select-none items-center justify-center rounded-lg text-xs font-semibold ${
                  m.role === 'user' ? 'bg-amber-100 text-amber-800' : 'bg-stone-800 text-stone-200'
                }`}>
                  {m.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                {/* Bubble speech */}
                <div className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                  m.role === 'user' 
                    ? 'bg-amber-800 text-white rounded-tr-none' 
                    : 'bg-white text-stone-800 border border-stone-200/60 rounded-tl-none font-light'
                }`}>
                  {m.content.split('\n').map((line, idx) => (
                    <p key={idx} className={idx > 0 ? 'mt-1.5' : ''}>
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div id="ai-typing-indicator" className="flex gap-3 max-w-[85%] mr-auto items-center">
                <div className="flex h-7 w-7 select-none items-center justify-center rounded-lg bg-stone-800 text-stone-200">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-2xl px-4 py-3 bg-white text-stone-500 border border-stone-200/60 rounded-tl-none flex items-center gap-1.5 text-xs font-light">
                  <Loader2 className="h-3 w-3 animate-spin text-amber-700" />
                  mountain host is composing...
                </div>
              </div>
            )}
          </div>

          {/* Form input */}
          <form 
            onSubmit={handleSubmit}
            className="p-3 border-t border-stone-150 bg-white flex items-center gap-2"
          >
            <input
              id="chat-input"
              type="text"
              required
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about suites, routes or rules..."
              className="flex-1 rounded-xl bg-stone-100 border border-transparent px-3.5 py-2.5 text-xs text-stone-800 placeholder-stone-500 focus:border-amber-600 focus:bg-white focus:outline-none"
            />
            <button
              id="btn-chat-submit"
              type="submit"
              disabled={!input.trim() || isTyping}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-800 text-white hover:bg-amber-900 disabled:bg-stone-200 disabled:text-stone-400 transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
