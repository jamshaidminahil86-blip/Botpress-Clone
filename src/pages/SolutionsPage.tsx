import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Headphones, Shield, TrendingUp, Wrench } from 'lucide-react';

const USE_CASES = [
  {
    icon: Headphones,
    title: 'Customer Support Automation',
    metric: '76% average deflection rate',
    summary:
      'Resolve order tracking, subscription changes, policy questions, and troubleshooting across Webchat and WhatsApp with seamless Botpress Desk handoff.',
    outcomes: [
      'Instant grounded answers from help center docs and Shopify/Stripe',
      'Full transcript and suggested reply on human escalation',
      'Zero per-seat fees for support specialists in Desk',
    ],
  },
  {
    icon: Wrench,
    title: 'IT & Internal Helpdesk',
    metric: '62% fewer manual IT tickets',
    summary:
      'Embed an autonomous agent inside Slack or Microsoft Teams to automate Okta MFA resets, software access approvals, and Jira triage.',
    outcomes: [
      'Identity-aware employee verification and approval workflows',
      'Automated Jira / Linear ticket creation with structured logs',
      '24/7 policy and HR handbook Q&A from Notion and Google Drive',
    ],
  },
  {
    icon: TrendingUp,
    title: 'AI Sales & Lead Qualification',
    metric: '+140% qualified pipeline speed',
    summary:
      'Engage high-intent website visitors, answer technical security questions accurately, qualify budget and volume, and sync enriched deals to HubSpot or Salesforce.',
    outcomes: [
      'Natural multi-turn qualification without rigid form friction',
      'Real-time CRM contact & deal creation',
      'Instant calendar routing for enterprise accounts',
    ],
  },
];

export function SolutionsPage() {
  const [monthlyTickets, setMonthlyTickets] = useState(5000);
  const deflectionRate = 0.76;
  const resolvedByAi = Math.round(monthlyTickets * deflectionRate);
  const hoursSaved = Math.round(resolvedByAi * 0.14);
  const estimatedMonthlySavings = Math.round(resolvedByAi * 4.5);

  return (
    <div className="bg-[#eceae2] text-[#1c1a17]">
      <section className="bg-[#f1f0ea] text-[#050404] pt-24 pb-20 border-b border-[#dad6ce]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#485d28] mb-3">
              Enterprise Solutions
            </p>
            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-medium tracking-[-0.03em] leading-[1.06] text-balance">
              Purpose-built AI agents for support, IT, and revenue teams.
            </h1>
            <p className="mt-5 text-lg text-[#625d54] leading-relaxed">
              Whether your engineering team builds in-house with Studio or partners with Botpress experts through Built For You, ship measurable automation in 3–5 days.
            </p>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="relative isolate">
        <div className="bp-paper-grain absolute inset-0 -z-10" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {USE_CASES.map((uc) => {
            const Icon = uc.icon;
            return (
              <div
                key={uc.title}
                className="p-7 rounded-lg border border-[#dad6ce] bg-[#f8f7f4] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Icon className="w-5 h-5 text-[#485d28]" />
                    <span className="text-xs font-mono text-[#485d28] tabular-nums">
                      {uc.metric}
                    </span>
                  </div>
                  <h2 className="text-xl font-medium text-[#1c1a17] mb-3">{uc.title}</h2>
                  <p className="text-sm text-[#625d54] leading-relaxed mb-6">{uc.summary}</p>
                  <ul className="space-y-2.5 mb-8">
                    {uc.outcomes.map((o) => (
                      <li key={o} className="flex items-start gap-2.5 text-sm text-[#403d36]">
                        <Check className="w-4 h-4 text-[#485d28] mt-0.5 shrink-0" />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to="/studio"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#110f0d] hover:text-[#485d28]"
                >
                  Test template in Studio <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
          </div>
        </div>
      </section>

      {/* Interactive ROI Estimator */}
      <section className="bg-[#f8f7f4] border-y border-[#dad6ce] py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-10 rounded-lg bg-[#eceae2] border border-[#dad6ce]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6">
                <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#485d28] mb-2">
                  Support Impact Estimator
                </p>
                <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#1c1a17] mb-3">
                  Estimate your monthly ticket deflection
                </h2>
                <p className="text-sm text-[#625d54] mb-6">
                  Adjust your current monthly inbound support volume to estimate hours saved and resolved conversations at the 76% Botpress benchmark.
                </p>

                <label className="block text-xs font-medium text-[#1c1a17] mb-2">
                  Monthly Support Conversations:{' '}
                  <span className="font-mono text-[#485d28] tabular-nums">
                    {monthlyTickets.toLocaleString()}
                  </span>
                </label>
                <input
                  type="range"
                  min={500}
                  max={50000}
                  step={500}
                  value={monthlyTickets}
                  onChange={(e) => setMonthlyTickets(Number(e.target.value))}
                  className="w-full accent-[#110f0d] cursor-pointer"
                />
                <div className="flex justify-between text-xs text-[#625d54] mt-1 font-mono tabular-nums">
                  <span>500</span>
                  <span>25,000</span>
                  <span>50,000</span>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
                <div className="p-5 rounded-md bg-[#f8f7f4] border border-[#dad6ce]">
                  <div className="text-xs text-[#625d54]">Autonomously Resolved / mo</div>
                  <div className="text-2xl font-medium text-[#1c1a17] mt-1 tabular-nums">
                    {resolvedByAi.toLocaleString()} conversations
                  </div>
                </div>
                <div className="p-5 rounded-md bg-[#f8f7f4] border border-[#dad6ce]">
                  <div className="text-xs text-[#625d54]">Agent Hours Reclaimed / mo</div>
                  <div className="text-2xl font-medium text-[#1c1a17] mt-1 tabular-nums">
                    {hoursSaved.toLocaleString()} hours
                  </div>
                </div>
                <div className="p-5 rounded-md bg-[#050404] text-[#f8f7f4]">
                  <div className="text-xs text-[#bbb5ab]">Estimated Monthly Support Savings</div>
                  <div className="text-2xl font-medium text-[#9bb1c8] mt-1 tabular-nums">
                    ${estimatedMonthlySavings.toLocaleString()} / mo
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Built For You */}
      <section id="built-for-you" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#485d28] mb-3">
              <Shield className="w-4 h-4" />
              Built For You
            </div>
            <h2 className="text-3xl font-medium tracking-[-0.02em] text-[#1c1a17] mb-4 text-balance">
              Need an enterprise agent shipped fast? Our engineers build it with you.
            </h2>
            <p className="text-[15px] text-[#625d54] leading-relaxed mb-6">
              Partner directly with Botpress forward-deployed AI engineers to design workflows, integrate legacy APIs, benchmark accuracy, and train your CX team on Desk.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[#110f0d] hover:bg-[#26241f] text-[#f8f7f4] text-sm font-medium transition-colors"
            >
              Book a Built For You consultation
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-6 rounded-lg overflow-hidden border border-[#dad6ce]">
            <img
              src="/src/assets/images/botpress_desk_workspace_1796895939279.jpg"
              alt="Botpress Built For You enterprise Desk deployment"
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
