import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2, Send, Globe, Smartphone, MessageCircle } from 'lucide-react';
import { BotpressLogo } from '../components/BotpressLogo';

const ACCENT_OPTIONS = [
  { name: 'Earth Ink', hex: '#110f0d' },
  { name: 'Fog Blue', hex: '#4588d4' },
  { name: 'Moss Olive', hex: '#525d28' },
  { name: 'Signal Terracotta', hex: '#e66b36' },
];

export function AIChatbotsPage() {
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');
  const [accentColor, setAccentColor] = useState('#110f0d');
  const [botName, setBotName] = useState('Acme Support Agent');
  const [radius, setRadius] = useState<'sharp' | 'rounded'>('rounded');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ id: string; role: 'user' | 'assistant'; text: string }>
  >([
    {
      id: '1',
      role: 'assistant',
      text: 'Welcome! Ask me about shipping timelines, product specs, or account billing.',
    },
  ]);

  const sendPreviewMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg = { id: `u_${Date.now()}`, role: 'user' as const, text: trimmed };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: next.map((m) => ({ role: m.role, content: m.text })),
          agentType: 'support',
          systemPrompt: `You are ${botName}, an omnichannel Botpress Webchat assistant embedded on a customer's website. Answer helpfully and concisely.`,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: data.reply || data.error || 'Unable to reach assistant.',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `err_${Date.now()}`, role: 'assistant', text: 'Connection error.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#eceae2] text-[#1c1a17]">
      <section className="bg-[#f1f0ea] text-[#050404] pt-24 pb-20 border-b border-[#dad6ce]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#485d28] mb-3">
              AI Chatbots & Webchat
            </p>
            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-medium tracking-[-0.03em] leading-[1.06] text-balance">
              Launch branded AI chatbots on every customer channel.
            </h1>
            <p className="mt-5 text-lg text-[#625d54] leading-relaxed">
              Customize Botpress Webchat with your brand colors, Light or Dark theme, and typography—then deploy the exact same agent to WhatsApp, Slack, Teams, and Messenger.
            </p>
          </div>
        </div>
      </section>

      <section className="relative isolate">
        <div className="bp-paper-grain absolute inset-0 -z-10" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 p-7 rounded-lg border border-[#dad6ce] bg-[#f8f7f4] space-y-6">
            <div>
              <h2 className="text-lg font-medium text-[#1c1a17] mb-1">Webchat Theme Studio</h2>
              <p className="text-xs text-[#625d54]">
                Configure your widget appearance and test live Gemini responses on the right.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1c1a17] mb-2">
                Assistant Display Name
              </label>
              <input
                type="text"
                value={botName}
                onChange={(e) => setBotName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-sm border border-[#dad6ce] bg-white text-sm text-[#1c1a17] focus:outline-none focus:border-[#110f0d]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1c1a17] mb-2">
                Surface Theme
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#e7e3da] rounded-sm">
                <button
                  type="button"
                  onClick={() => setThemeMode('light')}
                  className={`py-2 text-xs font-medium rounded-xs transition-colors cursor-pointer ${
                    themeMode === 'light' ? 'bg-[#f8f7f4] text-[#110f0d]' : 'text-[#625d54]'
                  }`}
                >
                  Light Stone
                </button>
                <button
                  type="button"
                  onClick={() => setThemeMode('dark')}
                  className={`py-2 text-xs font-medium rounded-xs transition-colors cursor-pointer ${
                    themeMode === 'dark' ? 'bg-[#110f0d] text-[#f8f7f4]' : 'text-[#625d54]'
                  }`}
                >
                  Dark Earth
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1c1a17] mb-2">
                Brand Accent Color
              </label>
              <div className="flex flex-wrap gap-2">
                {ACCENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.hex}
                    type="button"
                    onClick={() => setAccentColor(opt.hex)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border text-xs font-medium cursor-pointer ${
                      accentColor === opt.hex
                        ? 'border-[#110f0d] bg-white text-[#1c1a17]'
                        : 'border-[#dad6ce] bg-white/60 text-[#625d54]'
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: opt.hex }} />
                    {opt.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1c1a17] mb-2">
                Corner Radius
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#e7e3da] rounded-sm">
                <button
                  type="button"
                  onClick={() => setRadius('rounded')}
                  className={`py-2 text-xs font-medium rounded-xs cursor-pointer ${
                    radius === 'rounded' ? 'bg-[#f8f7f4] text-[#110f0d]' : 'text-[#625d54]'
                  }`}
                >
                  Soft Rounded (16px)
                </button>
                <button
                  type="button"
                  onClick={() => setRadius('sharp')}
                  className={`py-2 text-xs font-medium rounded-xs cursor-pointer ${
                    radius === 'sharp' ? 'bg-[#f8f7f4] text-[#110f0d]' : 'text-[#625d54]'
                  }`}
                >
                  Crisp Minimal (4px)
                </button>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/studio"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#110f0d] hover:bg-[#26241f] text-[#f8f7f4] text-sm font-medium transition-colors"
              >
                Deploy in Agent Studio
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Live Webchat Preview */}
          <div className="lg:col-span-7 flex justify-center bg-[#d8d3c8] p-6 sm:p-10 rounded-lg border border-[#dad6ce]">
            <div
              className={`w-full max-w-md border shadow-2xl overflow-hidden flex flex-col transition-colors ${
                radius === 'rounded' ? 'rounded-2xl' : 'rounded-sm'
              } ${
                themeMode === 'dark'
                  ? 'bg-[#110f0d] border-[#403d36] text-[#f8f7f4]'
                  : 'bg-[#f8f7f4] border-[#dad6ce] text-[#1c1a17]'
              }`}
            >
              <div
                className="px-5 py-4 text-white flex items-center justify-between"
                style={{ backgroundColor: accentColor }}
              >
                <div className="flex items-center gap-3">
                  <BotpressLogo theme="dark" showWordmark={false} size={24} />
                  <div>
                    <div className="text-sm font-medium">{botName || 'Acme Support Agent'}</div>
                    <div className="text-[11px] text-white/80">Instant AI replies</div>
                  </div>
                </div>
              </div>

              <div className="p-5 h-[290px] overflow-y-auto space-y-3 text-sm">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[82%] px-3.5 py-2.5 leading-relaxed ${
                        radius === 'rounded' ? 'rounded-2xl' : 'rounded-sm'
                      } ${
                        m.role === 'user'
                          ? 'text-white'
                          : themeMode === 'dark'
                          ? 'bg-[#26241f] text-[#f8f7f4]'
                          : 'bg-[#eceae2] text-[#1c1a17]'
                      }`}
                      style={m.role === 'user' ? { backgroundColor: accentColor } : undefined}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex items-center gap-2 text-xs text-[#958f84]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Typing...
                  </div>
                )}
              </div>

              <form
                onSubmit={sendPreviewMessage}
                className={`p-3 border-t flex gap-2 ${
                  themeMode === 'dark' ? 'border-[#26241f]' : 'border-[#dad6ce]'
                }`}
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Send a test message..."
                  className={`flex-1 px-3.5 py-2 text-sm rounded-sm border focus:outline-none ${
                    themeMode === 'dark'
                      ? 'bg-[#050404] border-[#403d36] text-[#f8f7f4]'
                      : 'bg-white border-[#dad6ce] text-[#1c1a17]'
                  }`}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="px-3.5 py-2 rounded-sm text-white text-sm font-medium disabled:opacity-50 cursor-pointer"
                  style={{ backgroundColor: accentColor }}
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
        </div>
      </section>

      <section className="bg-[#f8f7f4] border-t border-[#dad6ce] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Globe,
              title: 'Web & In-App SDK',
              text: 'Drop one script tag or React component into any product, docs portal, or checkout flow.',
            },
            {
              icon: Smartphone,
              title: 'WhatsApp & SMS',
              text: 'Support rich media, quick-reply buttons, and proactive shipping alerts globally.',
            },
            {
              icon: MessageCircle,
              title: 'Slack & Microsoft Teams',
              text: 'Deploy internal employee helpdesks that answer IT, HR, and onboarding questions in threads.',
            },
          ].map((ch) => {
            const Icon = ch.icon;
            return (
              <div key={ch.title} className="p-6 rounded-lg bg-[#eceae2] border border-[#dad6ce]">
                <Icon className="w-5 h-5 text-[#485d28] mb-3" />
                <h3 className="text-base font-medium text-[#1c1a17] mb-2">{ch.title}</h3>
                <p className="text-sm text-[#625d54] leading-relaxed">{ch.text}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
