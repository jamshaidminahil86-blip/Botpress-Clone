import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, ArrowRight } from 'lucide-react';
import { PRICING_COMPARISON_ROWS, PRICING_TIERS } from '../data/botpressContent';

const FAQS = [
  {
    q: 'What counts as a conversation in Botpress?',
    a: 'A conversation is billed once per unique session containing at least two messages from the end user within a billing month. Single-message bounces or bot greetings do not consume your allowance.',
  },
  {
    q: 'Is AI spend / LLM token cost included in my plan?',
    a: 'Yes. Botpress bundles frontier LLM inference, Knowledge Base embeddings, and vector search directly into every plan—so you never get surprise API overage bills.',
  },
  {
    q: 'Why does Botpress offer unlimited seats on Team and Enterprise?',
    a: 'Traditional helpdesks charge per human seat, penalizing teams for collaborating across engineering, CX, and operations. Botpress Desk gives unlimited seats on Team and Enterprise.',
  },
  {
    q: 'What happens if I exceed my included monthly conversations?',
    a: 'The Free tier hard-caps at 100 conversations/month. Plus ($65 per 100 extra conversations) and Team ($50 per 100 extra conversations) scale smoothly with automatic conversation packs.',
  },
];

export function PricingPage() {
  const [annual, setAnnual] = useState(true);
  const [estConversations, setEstConversations] = useState(500);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const recommendedPlan =
    estConversations <= 100
      ? 'Free'
      : estConversations <= 750
      ? 'Plus'
      : estConversations <= 4000
      ? 'Team'
      : 'Enterprise';

  const calculateEstimatedCost = () => {
    if (estConversations <= 100) return '$0 / mo';
    if (estConversations <= 750) {
      const base = annual ? 150 : 179;
      const extraBlocks = Math.max(0, Math.ceil((estConversations - 250) / 100));
      return `$${base + extraBlocks * 65} / mo`;
    }
    if (estConversations <= 4000) {
      const base = annual ? 750 : 895;
      const extraBlocks = Math.max(0, Math.ceil((estConversations - 1500) / 100));
      return `$${base + extraBlocks * 50} / mo`;
    }
    return 'Custom Volume SLA';
  };

  return (
    <div className="bg-[#eceae2] text-[#1c1a17]">
      {/* Light Warm Beige Hero */}
      <section className="bg-[#f1f0ea] text-[#050404] pt-24 pb-20 border-b border-[#dad6ce]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#485d28] mb-4">
            Transparent Pricing
          </p>
          <h1 className="text-[clamp(2.35rem,4.5vw,3.75rem)] font-medium tracking-[-0.03em] leading-[1.06] text-[#050404] text-balance max-w-4xl mx-auto">
            Priced for the work it does, not the seats it fills.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#625d54] max-w-2xl mx-auto leading-relaxed">
            Start free with 100 monthly conversations. Scale without per-seat penalties across Botpress Studio, Knowledge Bases, and Desk.
          </p>

          {/* Billing Toggle */}
          <div className="mt-9 inline-flex items-center gap-1 p-1 rounded-md bg-[#e7e3da] border border-[#dad6ce]">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                !annual ? 'bg-[#050404] text-[#f8f7f4]' : 'text-[#625d54] hover:text-[#050404]'
              }`}
            >
              Monthly billing
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                annual ? 'bg-[#050404] text-[#f8f7f4]' : 'text-[#625d54] hover:text-[#050404]'
              }`}
            >
              Annual billing · Save 16%
            </button>
          </div>
        </div>
      </section>

      {/* 4 Pricing Tier Cards */}
      <section className="relative isolate">
        <div className="bp-paper-grain absolute inset-0 -z-10" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {PRICING_TIERS.map((tier) => {
            const price = annual ? tier.annualPrice : tier.monthlyPrice;
            const isHighlighted = Boolean(tier.highlighted);
            return (
              <div
                key={tier.id}
                className={`p-7 rounded-lg border flex flex-col justify-between transition-colors ${
                  isHighlighted
                    ? 'bg-[#050404] text-[#f8f7f4] border-[#403d36] shadow-2xl'
                    : 'bg-[#f8f7f4] text-[#1c1a17] border-[#dad6ce]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-base font-medium">{tier.name}</span>
                    {isHighlighted && (
                      <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#9bb1c8]">
                        Popular
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-xs mb-6 leading-relaxed ${
                      isHighlighted ? 'text-[#bbb5ab]' : 'text-[#625d54]'
                    }`}
                  >
                    {tier.audience}
                  </div>

                  <div className="mb-6 pb-6 border-b border-current/10">
                    {price !== null ? (
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-4xl font-medium tracking-[-0.03em] tabular-nums">
                          ${price}
                        </span>
                        <span
                          className={`text-xs ${
                            isHighlighted ? 'text-[#bbb5ab]' : 'text-[#625d54]'
                          }`}
                        >
                          / month
                        </span>
                      </div>
                    ) : (
                      <div className="text-3xl font-medium tracking-[-0.02em]">Custom</div>
                    )}
                    <div
                      className={`mt-2.5 text-xs font-mono tabular-nums ${
                        isHighlighted ? 'text-[#9bb1c8]' : 'text-[#485d28]'
                      }`}
                    >
                      {tier.conversationsIncluded}
                    </div>
                    <div
                      className={`text-[11px] mt-1 ${
                        isHighlighted ? 'text-[#958f84]' : 'text-[#625d54]'
                      }`}
                    >
                      {tier.overageRate}
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {tier.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isHighlighted ? 'text-[#9bb1c8]' : 'text-[#485d28]'
                          }`}
                        />
                        <span className={isHighlighted ? 'text-[#dad6ce]' : 'text-[#403d36]'}>
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={tier.id === 'enterprise' ? '/contact' : '/signup'}
                  className={`w-full py-2.5 px-4 rounded-sm text-center text-sm font-medium transition-colors ${
                    isHighlighted
                      ? 'bg-[#f8f7f4] hover:bg-[#e7e3da] text-[#110f0d]'
                      : 'bg-[#110f0d] hover:bg-[#26241f] text-[#f8f7f4]'
                  }`}
                >
                  {tier.ctaLabel}
                </Link>
              </div>
            );
          })}
        </div>

        {/* Interactive Cost Calculator */}
        <div className="mt-14 p-8 rounded-lg border border-[#dad6ce] bg-[#f8f7f4] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <h2 className="text-xl font-medium tracking-[-0.02em] text-[#1c1a17] mb-2">
              Conversation Volume Estimator
            </h2>
            <p className="text-sm text-[#625d54] mb-5">
              Slide to your expected monthly conversations to calculate the optimal Botpress tier and pack pricing.
            </p>
            <input
              type="range"
              min={50}
              max={5000}
              step={50}
              value={estConversations}
              onChange={(e) => setEstConversations(Number(e.target.value))}
              className="w-full accent-[#110f0d] cursor-pointer"
            />
            <div className="flex justify-between text-xs font-mono text-[#625d54] mt-1.5 tabular-nums">
              <span>50 / mo</span>
              <span>1,500 / mo</span>
              <span>5,000+ / mo</span>
            </div>
          </div>
          <div className="lg:col-span-5 p-6 rounded-md bg-[#eceae2] border border-[#dad6ce] flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-[#625d54]">
                {estConversations.toLocaleString()} conv/mo · {recommendedPlan}
              </div>
              <div className="text-2xl font-medium text-[#1c1a17] mt-1 tabular-nums">
                {calculateEstimatedCost()}
              </div>
            </div>
            <Link
              to={recommendedPlan === 'Enterprise' ? '/contact' : '/signup'}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#110f0d] hover:bg-[#26241f] text-[#f8f7f4] text-xs font-medium whitespace-nowrap transition-colors"
            >
              Choose {recommendedPlan} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
        </div>
      </section>

      {/* Feature Comparison Table */}
      <section className="bg-[#f8f7f4] border-y border-[#dad6ce] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#1c1a17] mb-6">
            Plan Comparison
          </h2>
          <div className="overflow-x-auto rounded-lg border border-[#dad6ce] bg-[#f8f7f4]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#eceae2] border-b border-[#dad6ce]">
                  <th className="py-3.5 px-5 font-medium text-[#1c1a17]">Capability</th>
                  <th className="py-3.5 px-5 font-medium text-[#1c1a17]">Free</th>
                  <th className="py-3.5 px-5 font-medium text-[#1c1a17]">Plus</th>
                  <th className="py-3.5 px-5 font-medium text-[#485d28]">Team</th>
                  <th className="py-3.5 px-5 font-medium text-[#1c1a17]">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dad6ce]">
                {PRICING_COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-[#eceae2]/50 transition-colors">
                    <td className="py-3.5 px-5 font-medium text-[#1c1a17]">{row.feature}</td>
                    <td className="py-3.5 px-5 text-[#625d54] tabular-nums">{row.free}</td>
                    <td className="py-3.5 px-5 text-[#625d54] tabular-nums">{row.plus}</td>
                    <td className="py-3.5 px-5 font-medium text-[#1c1a17] tabular-nums">{row.team}</td>
                    <td className="py-3.5 px-5 text-[#625d54] tabular-nums">{row.enterprise}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#1c1a17] mb-8 text-center">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((faq, idx) => (
            <div key={faq.q} className="rounded-lg border border-[#dad6ce] overflow-hidden bg-[#f8f7f4]">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#e7e3da]/40 cursor-pointer transition-colors"
              >
                <span className="text-sm font-medium text-[#1c1a17]">{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#625d54] transition-transform duration-200 ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {openFaq === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-4 text-sm text-[#625d54] leading-relaxed">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
