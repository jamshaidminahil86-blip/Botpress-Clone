import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Layers, GitCommit, Database, Inbox, Shield, Cpu } from 'lucide-react';
import { HalftonePrismCanvas } from '../components/HalftonePrismCanvas';

export function ProductPage() {
  const modules = [
    {
      number: '01',
      icon: Layers,
      title: 'Botpress Studio',
      subtitle: 'Visual builder + Autonomous Nodes',
      description:
        'Combine deterministic workflow nodes with autonomous LLM reasoning. Define typed memory schemas, branch on API outcomes, and inspect every execution step inside the real-time emulator.',
      highlights: [
        'Visual drag-and-drop flow canvas with TypeScript code hooks',
        'Multi-LLM routing across Gemini, OpenAI, and Anthropic',
        'Git-style staging, testing, and instant production rollback',
      ],
    },
    {
      number: '02',
      icon: Database,
      title: 'Knowledge Bases & Tables',
      subtitle: 'Grounded retrieval with zero hallucinations',
      description:
        'Ingest documentation URLs, PDFs, Notion workspaces, and structured spreadsheets. Store transactional rows in Botpress Tables so agents query exact pricing and inventory.',
      highlights: [
        'Automatic web crawling and incremental re-indexing',
        'Inline source citations and retrieval confidence scoring',
        'Structured relational tables queried directly by agent actions',
      ],
    },
    {
      number: '03',
      icon: Inbox,
      title: 'Botpress Desk',
      subtitle: 'AI-native helpdesk & seamless escalation',
      description:
        'Unify human specialists and AI agents in one shared workspace. When an issue requires judgment, Desk surfaces full context, customer attributes, and AI-drafted replies.',
      highlights: [
        'Instant escalation rules based on sentiment or VIP tier',
        'One-click AI reply suggestions grounded in Knowledge Bases',
        'SLA routing queues with zero per-seat licensing charges',
      ],
    },
    {
      number: '04',
      icon: Shield,
      title: 'Governance & Observability',
      subtitle: 'Enterprise-ready security & analytics',
      description:
        'Monitor deflection rates, containment accuracy, latency, and integration error logs from one console. Built for SOC 2 Type II, GDPR, and SAML SSO compliance.',
      highlights: [
        'End-to-end conversation transcripts & workflow trace logs',
        'PII masking before outbound model inference',
        'Role-based permissions for engineering and CX teams',
      ],
    },
  ];

  return (
    <div className="bg-[#eceae2] text-[#1c1a17]">
      <section className="bg-[#f1f0ea] text-[#050404] pt-24 pb-20 border-b border-[#dad6ce]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#485d28] mb-3">
              Botpress Platform
            </p>
            <h1 className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-medium tracking-[-0.03em] leading-[1.06] text-balance">
              One platform to build, govern, and scale AI agents.
            </h1>
            <p className="mt-5 text-lg text-[#625d54] leading-relaxed">
              From visual flow orchestration and grounded Knowledge Bases to human-in-the-loop Desk operations, Botpress gives your team complete control over every conversation.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/studio"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#050404] hover:bg-[#26241f] text-[#f8f7f4] text-sm font-medium transition-colors"
              >
                Try Agent Studio
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm border border-[#dad6ce] bg-[#f8f7f4] hover:bg-[#e7e3da] text-[#050404] text-sm font-medium transition-colors"
              >
                Compare plans
              </Link>
            </div>
          </div>

          <div className="mt-12 rounded-xl border border-[#dad6ce] overflow-hidden bg-[#f8f7f4] shadow-xl">
            <img
              src="/src/assets/images/botpress_hero_studio_1796895938694.jpg"
              alt="Botpress Studio Platform Architecture"
              referrerPolicy="no-referrer"
              className="w-full aspect-[16/9] object-cover"
            />
          </div>
        </div>
      </section>

      <section className="relative isolate py-24">
        <div className="bp-paper-grain absolute inset-0 -z-10" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.number}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-8 rounded-lg border border-[#dad6ce] bg-[#f8f7f4]"
              >
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.12em] text-[#485d28] mb-3">
                    <Icon className="w-4 h-4" />
                    <span>{mod.number} · {mod.subtitle}</span>
                  </div>
                  <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#1c1a17]">
                    {mod.title}
                  </h2>
                </div>
                <div className="lg:col-span-7">
                  <p className="text-[15px] text-[#625d54] leading-relaxed mb-5">
                    {mod.description}
                  </p>
                  <ul className="space-y-2.5">
                    {mod.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#403d36]">
                        <Check className="w-4 h-4 text-[#485d28] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="relative bg-[#050404] text-[#f8f7f4] border-t border-[#26241f] py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-medium tracking-[-0.02em]">
              Ready to inspect the workflow engine?
            </h2>
            <p className="text-sm text-[#bbb5ab] mt-1">
              Build a custom Gemini-powered workflow and chat with your agent in seconds.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/studio"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#9bb1c8] hover:bg-[#b2c4d8] text-[#050404] text-sm font-medium transition-colors"
            >
              Open Agent Studio
              <Cpu className="w-4 h-4" />
            </Link>
            <Link
              to="/ai-agents"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm border border-[#403d36] text-[#f8f7f4] hover:bg-[#26241f] text-sm font-medium transition-colors"
            >
              Explore AI Agents
              <GitCommit className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <div className="hidden lg:block absolute right-12 bottom-0 w-72 opacity-80 pointer-events-none">
          <HalftonePrismCanvas
            preset="R21 · Field Turn trio"
            fill="#EBE7E1"
            ink="#341106"
            dotSize={4.8}
            rate={8}
            crop="bottom-half"
          />
        </div>
      </section>
    </div>
  );
}
