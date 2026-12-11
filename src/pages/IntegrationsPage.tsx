import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X, ArrowRight, Check } from 'lucide-react';
import { INTEGRATIONS_CATALOG, IntegrationItem } from '../data/botpressContent';

const CATEGORIES = [
  'All',
  'Channels',
  'CRM & Support',
  'Data & Knowledge',
  'LLMs & Models',
  'Developer & Ops',
] as const;

export function IntegrationsPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selected, setSelected] = useState<IntegrationItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INTEGRATIONS_CATALOG.filter((item) => {
      const matchesCat = category === 'All' || item.category === category;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [query, category]);

  return (
    <div className="bg-[#eceae2] min-h-screen text-[#1c1a17]">
      <section className="bg-[#f1f0ea] text-[#050404] pt-24 pb-20 border-b border-[#dad6ce]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#485d28] mb-3">
              Botpress Hub
            </p>
            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-medium tracking-[-0.03em] leading-[1.06] text-balance">
              190+ integrations to connect your agent everywhere.
            </h1>
            <p className="mt-5 text-lg text-[#625d54] leading-relaxed">
              Connect messaging channels, ticketing queues, CRMs, relational databases, and frontier LLMs in one click—or build private integrations with our TypeScript SDK.
            </p>
          </div>
        </div>
      </section>

      <section className="relative isolate">
        <div className="bp-paper-grain absolute inset-0 -z-10" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          {/* Search and Category Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#625d54] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search integrations (e.g., Zendesk, Slack)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-sm border border-[#dad6ce] bg-[#f8f7f4] text-sm text-[#1c1a17] focus:outline-none focus:border-[#110f0d]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-[#e7e3da] rounded-sm">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-[#110f0d] text-[#f8f7f4]'
                    : 'text-[#625d54] hover:text-[#1c1a17]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Integration Grid */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center rounded-lg border border-[#dad6ce] bg-[#f8f7f4]">
            <p className="text-base font-medium text-[#1c1a17]">No integrations match "{query}"</p>
            <p className="text-sm text-[#625d54] mt-1 mb-4">
              Try clearing your search or switching categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
              className="px-4 py-2 rounded-sm bg-[#110f0d] text-[#f8f7f4] text-sm font-medium cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className="text-left p-6 rounded-lg border border-[#dad6ce] bg-[#f8f7f4] hover:border-[#110f0d] transition-colors flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="text-xs font-mono text-[#625d54] mb-2">
                    {item.category} · Setup {item.setupTime}
                  </div>
                  <h2 className="text-lg font-medium text-[#1c1a17] mb-2">{item.name}</h2>
                  <p className="text-sm text-[#625d54] leading-relaxed">{item.summary}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#e7e3da] flex items-center justify-between text-xs font-medium">
                  <span className="text-[#625d54]">{item.tier}</span>
                  <span className="text-[#485d28] inline-flex items-center gap-1">
                    Inspect actions <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
        </div>
      </section>

      {/* Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-lg w-full rounded-lg bg-[#f8f7f4] border border-[#dad6ce] p-7 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="text-xs font-mono text-[#625d54] mb-1">
                    {selected.category} · {selected.tier}
                  </div>
                  <h3 className="text-2xl font-medium text-[#1c1a17]">{selected.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close modal"
                  className="p-2 rounded-sm hover:bg-[#e7e3da] text-[#625d54] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-[#625d54] leading-relaxed mb-6">{selected.summary}</p>
              <div className="mb-6">
                <div className="text-xs font-medium uppercase tracking-[0.1em] text-[#1c1a17] mb-3">
                  Supported Agent Actions
                </div>
                <ul className="space-y-2">
                  {selected.capabilities.map((cap) => (
                    <li key={cap} className="flex items-center gap-2.5 text-sm text-[#403d36]">
                      <Check className="w-4 h-4 text-[#485d28] shrink-0" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#dad6ce]">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-sm border border-[#dad6ce] text-sm font-medium text-[#1c1a17] hover:bg-[#e7e3da] cursor-pointer"
                >
                  Close
                </button>
                <Link
                  to={`/studio?integration=${encodeURIComponent(selected.name)}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#110f0d] hover:bg-[#26241f] text-[#f8f7f4] text-sm font-medium transition-colors"
                >
                  Connect in Studio
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
