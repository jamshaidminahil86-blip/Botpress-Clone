import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { MessageSquare, X, Send, Sun, Moon, ArrowUpRight, Loader2 } from 'lucide-react';
import { BotpressLogo } from './BotpressLogo';

interface WidgetMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const STARTER_PROMPTS = [
  'How does Botpress pricing work?',
  'Can I connect Zendesk and WhatsApp?',
  'Explain Autonomous Nodes vs Flows',
];

export function FloatingWebchatWidget() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<WidgetMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hi! I am the Botpress Support Agent powered by Gemini. Ask me about Studio workflows, Desk human handoff, integrations, or pricing.',
    },
  ]);

  if (
    location.pathname === '/studio' ||
    location.pathname === '/login' ||
    location.pathname === '/signup' ||
    location.pathname === '/forgot-password' ||
    location.pathname === '/reset-password'
  ) {
    return null;
  }

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: WidgetMessage = { id: `u_${Date.now()}`, role: 'user', content: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          agentType: 'sales',
          systemPrompt:
            'You are the official Botpress Website Assistant inside the floating Webchat widget. Answer questions accurately about Botpress Studio, Desk, Knowledge Bases, Integrations, and Pricing (Free $0/100 conv, Plus $150/250 conv, Team $750/1500 conv, Enterprise Custom). Keep responses concise and helpful.',
          integrations: ['Webchat', 'Knowledge Base', 'Botpress Desk'],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to reach assistant.');
      }
      setMessages((prev) => [
        ...prev,
        { id: `a_${Date.now()}`, role: 'assistant', content: data.reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'assistant',
          content:
            err instanceof Error
              ? err.message
              : 'Sorry, I encountered a connection issue. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`mb-3 w-[350px] sm:w-[380px] origin-bottom-right rounded-xl border shadow-2xl overflow-hidden flex flex-col transition-colors ${
              darkMode
                ? 'bg-[#110f0d] border-[#403d36] text-[#f8f7f4]'
                : 'bg-[#f8f7f4] border-[#dad6ce] text-[#1c1a17]'
            }`}
          >
          {/* Widget Header */}
          <div className="bg-[#110f0d] text-[#f8f7f4] px-4 py-3.5 flex items-center justify-between border-b border-[#26241f]">
            <div className="flex items-center gap-2.5">
              <BotpressLogo theme="dark" showWordmark={false} size={22} />
              <div>
                <div className="text-sm font-medium leading-tight">Botpress Agent</div>
                <div className="text-[11px] text-[#9bb1c8]">Customer Support AI</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                aria-label="Toggle widget theme"
                className="p-1.5 rounded-sm hover:bg-white/10 transition-colors cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat widget"
                className="p-1.5 rounded-sm hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="p-4 h-[310px] overflow-y-auto space-y-3 text-sm">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#110f0d] text-[#f8f7f4] border border-[#26241f]'
                      : darkMode
                      ? 'bg-[#26241f] text-[#f8f7f4]'
                      : 'bg-[#eceae2] text-[#1c1a17]'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
                    darkMode ? 'bg-[#26241f] text-[#dad6ce]' : 'bg-[#eceae2] text-[#625d54]'
                  }`}
                >
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#485d28]" />
                  Thinking...
                </div>
              </div>
            )}
          </div>

          {/* Quick prompts */}
          {messages.length <= 2 && (
            <div
              className={`px-4 pb-2 flex flex-wrap gap-1.5 border-t pt-2.5 ${
                darkMode ? 'border-[#26241f]' : 'border-[#dad6ce]'
              }`}
            >
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className={`text-xs px-2.5 py-1.5 rounded-sm border text-left transition-colors cursor-pointer ${
                    darkMode
                      ? 'border-[#403d36] hover:bg-[#26241f] text-[#dad6ce]'
                      : 'border-[#dad6ce] hover:bg-[#eceae2] text-[#403d36]'
                  }`}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className={`p-3 border-t flex items-center gap-2 ${
              darkMode ? 'border-[#26241f]' : 'border-[#dad6ce]'
            }`}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Botpress anything..."
              className={`flex-1 text-sm px-3 py-2 rounded-sm border focus:outline-none ${
                darkMode
                  ? 'bg-[#050404] border-[#403d36] text-[#f8f7f4] placeholder:text-[#7c766b]'
                  : 'bg-white border-[#dad6ce] text-[#1c1a17] placeholder:text-[#958f84]'
              }`}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="p-2 rounded-sm bg-[#110f0d] hover:bg-[#26241f] disabled:opacity-50 text-[#f8f7f4] transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div
            className={`px-4 py-2 text-[11px] flex items-center justify-between border-t ${
              darkMode
                ? 'bg-[#050404] border-[#26241f] text-[#958f84]'
                : 'bg-[#eceae2] border-[#dad6ce] text-[#625d54]'
            }`}
          >
            <span>Webchat Preview</span>
            <Link
              to="/studio"
              className={`inline-flex items-center gap-1 font-medium hover:underline ${
                darkMode ? 'text-[#9bb1c8]' : 'text-[#1c1a17]'
              }`}
            >
              Open full Studio <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-end gap-2.5">
        {!isOpen && (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="hidden sm:flex h-[62px] w-[295px] items-center gap-3 rounded-[4px] border border-[#e5e2da] bg-white px-4 text-left shadow-[0_8px_24px_rgba(17,15,13,0.18)] cursor-pointer"
            aria-label="Open Botpress assistant"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#050404] text-[#f8f7f4]">
              <BotpressLogo theme="dark" showWordmark={false} size={22} />
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-medium leading-tight text-[#625d54]">
                Hi! <span aria-hidden="true">👋</span> Need help?
              </span>
              <span className="mt-1 block text-[11.5px] leading-tight text-[#625d54]">
                Botpress · in 0 seconds
              </span>
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Minimize Botpress assistant' : 'Open Botpress assistant'}
          className="w-13 h-13 rounded-full bg-[#110f0d] hover:bg-[#26241f] text-[#f8f7f4] border border-[#403d36] shadow-2xl flex items-center justify-center transition-transform duration-150 hover:scale-105 cursor-pointer"
        >
          {isOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}
