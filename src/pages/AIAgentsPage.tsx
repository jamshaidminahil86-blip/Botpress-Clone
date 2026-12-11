import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, Loader2, Sparkles, CheckCircle2, Workflow } from 'lucide-react';

interface GeneratedNode {
  id: string;
  title: string;
  kind: string;
  detail: string;
}

export function AIAgentsPage() {
  const [goal, setGoal] = useState(
    'Resolve SaaS billing disputes by checking Stripe invoices, applying refund policy rules, and escalating disputes over $500 to Botpress Desk.'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [workflowName, setWorkflowName] = useState('Autonomous Billing Resolution');
  const [systemPrompt, setSystemPrompt] = useState(
    'Verify the customer email and invoice ID via Stripe, apply automatic refund rules for duplicate charges under $500, and route high-value disputes to Botpress Desk.'
  );
  const [nodes, setNodes] = useState<GeneratedNode[]>([
    {
      id: 'n1',
      title: 'Capture Billing Intent',
      kind: 'Trigger',
      detail: 'Extract invoice ID, account email, and dispute reason from user message.',
    },
    {
      id: 'n2',
      title: 'Policy & Refund Guardrail',
      kind: 'Knowledge Base',
      detail: 'Verify refund eligibility rules and SLA windows from indexed policy docs.',
    },
    {
      id: 'n3',
      title: 'Stripe Invoice Verification',
      kind: 'Integration',
      detail: 'Execute Stripe lookup and process automated refund when duplicate < $500.',
    },
    {
      id: 'n4',
      title: 'VIP Escalation Queue',
      kind: 'Desk Escalation',
      detail: 'Escalate disputes >= $500 to human finance queue with structured summary.',
    },
  ]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim() || loading) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/agent/workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: goal.trim(),
          integrations: ['Stripe', 'Knowledge Base', 'Botpress Desk', 'Slack'],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate agent workflow.');
      }
      setWorkflowName(data.workflowName || 'Generated Autonomous Agent');
      setSystemPrompt(data.systemPrompt || '');
      if (Array.isArray(data.nodes)) {
        setNodes(data.nodes);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate workflow.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#eceae2] text-[#1c1a17]">
      <section className="bg-[#f1f0ea] text-[#050404] pt-24 pb-20 border-b border-[#dad6ce]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#485d28] mb-3">
                Autonomous AI Agents
              </p>
              <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-medium tracking-[-0.03em] leading-[1.06] text-balance">
                Agents that reason, call APIs, and finish tasks safely.
              </h1>
              <p className="mt-5 text-lg text-[#625d54] leading-relaxed">
                Botpress Autonomous Nodes give LLMs bounded freedom inside deterministic workflows—so agents take real actions across your stack without drifting off-policy.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/studio"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#050404] hover:bg-[#26241f] text-[#f8f7f4] text-sm font-medium transition-colors"
                >
                  Build in Studio
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/integrations"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm border border-[#dad6ce] bg-[#f8f7f4] hover:bg-[#e7e3da] text-[#050404] text-sm font-medium transition-colors"
                >
                  View Agent Tools
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6 rounded-xl border border-[#dad6ce] overflow-hidden bg-[#f8f7f4] shadow-xl">
              <img
                src="/src/assets/images/botpress_knowledge_hub_1796895938904.jpg"
                alt="Botpress AI Agent Knowledge and Tool Orchestration"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Gemini Workflow Architect */}
      <section className="relative isolate py-24">
        <div className="bp-paper-grain absolute inset-0 -z-10" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#485d28] mb-2">
              Interactive Workflow Generator
            </p>
            <h2 className="text-3xl font-medium tracking-[-0.02em] text-[#1c1a17] text-balance">
              Describe an agent goal and generate its Botpress architecture.
            </h2>
          </div>

          <form onSubmit={handleGenerate} className="mb-10 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Describe what your AI agent should automate..."
              className="flex-1 px-4 py-3 rounded-sm border border-[#dad6ce] bg-[#f8f7f4] text-sm text-[#1c1a17] focus:outline-none focus:border-[#110f0d]"
            />
            <button
              type="submit"
              disabled={loading || !goal.trim()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-[#110f0d] hover:bg-[#26241f] disabled:opacity-50 text-[#f8f7f4] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Generate Workflow
            </button>
          </form>

          {error && (
            <div className="mb-6 p-4 rounded-sm border border-red-200 bg-red-50 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="p-8 rounded-lg border border-[#dad6ce] bg-[#f8f7f4]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#dad6ce]">
              <div>
                <div className="text-xs font-mono uppercase tracking-[0.12em] text-[#485d28] mb-1">
                  Generated Blueprint
                </div>
                <h3 className="text-xl font-medium text-[#1c1a17]">{workflowName}</h3>
              </div>
              <Link
                to="/studio"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#110f0d] text-[#f8f7f4] text-xs font-medium hover:bg-[#26241f] transition-colors w-fit"
              >
                <Workflow className="w-3.5 h-3.5" />
                Run in Studio Emulator
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {nodes.map((node, index) => (
                <div
                  key={node.id || index}
                  className="p-5 rounded-md bg-[#eceae2] border border-[#dad6ce] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-[#625d54] mb-2">
                      <span>Step 0{index + 1}</span>
                      <span className="text-[#485d28]">{node.kind}</span>
                    </div>
                    <h4 className="text-sm font-medium text-[#1c1a17] mb-2">{node.title}</h4>
                    <p className="text-xs text-[#625d54] leading-relaxed">{node.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-md bg-[#110f0d] text-[#f8f7f4] border border-[#26241f]">
              <div className="flex items-center gap-2 text-xs font-mono text-[#9bb1c8] mb-1.5">
                <Cpu className="w-4 h-4" />
                Generated Autonomous Node Instructions
              </div>
              <p className="text-sm text-[#dad6ce] font-mono leading-relaxed">{systemPrompt}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f8f7f4] border-t border-[#dad6ce] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Typed Memory & Context',
              desc: 'Persist user, session, and workflow variables cleanly across turns with strict TypeScript schemas.',
            },
            {
              title: 'Deterministic Exit Conditions',
              desc: 'Define exact validation gates before an Autonomous Node transitions to billing, CRM, or escalation paths.',
            },
            {
              title: 'Multi-Model Flexibility',
              desc: 'Swap or combine Gemini, OpenAI, and Anthropic per node based on latency, reasoning depth, and cost.',
            },
          ].map((item) => (
            <div key={item.title} className="p-6 rounded-lg bg-[#eceae2] border border-[#dad6ce]">
              <CheckCircle2 className="w-5 h-5 text-[#485d28] mb-3" />
              <h3 className="text-base font-medium text-[#1c1a17] mb-2">{item.title}</h3>
              <p className="text-sm text-[#625d54] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
