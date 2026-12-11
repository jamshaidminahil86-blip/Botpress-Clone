import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { RESOURCES_LIBRARY, ResourceItem } from '../data/botpressContent';

const RESOURCE_CATEGORIES = ['All', 'Guides', 'Case Studies', 'Engineering', 'Academy'] as const;

export function ResourcesPage() {
  const [filter, setFilter] = useState<(typeof RESOURCE_CATEGORIES)[number]>('All');
  const [activeArticle, setActiveArticle] = useState<ResourceItem | null>(null);

  const items = RESOURCES_LIBRARY.filter(
    (item) => filter === 'All' || item.category === filter
  );

  return (
    <div className="bg-[#eceae2] text-[#1c1a17] min-h-screen">
      <section className="bg-[#f1f0ea] text-[#050404] pt-24 pb-20 border-b border-[#dad6ce]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#485d28] mb-3">
              Resources & Engineering
            </p>
            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-medium tracking-[-0.03em] leading-[1.06] text-balance">
              Guides, case studies, and blueprints for AI agent builders.
            </h1>
            <p className="mt-4 text-base text-[#625d54] leading-relaxed">
              Learn how high-performing teams architect Autonomous Nodes, ground Knowledge Bases, and scale Botpress Desk operations.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-1.5 p-1 bg-[#e7e3da] border border-[#dad6ce] rounded-sm w-fit">
            {RESOURCE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 text-xs font-medium rounded-xs transition-colors cursor-pointer ${
                  filter === cat
                    ? 'bg-[#050404] text-[#f8f7f4]'
                    : 'text-[#625d54] hover:text-[#050404]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="relative isolate">
        <div className="bp-paper-grain absolute inset-0 -z-10" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveArticle(item)}
                className="text-left p-8 rounded-lg border border-[#dad6ce] bg-[#f8f7f4] hover:border-[#110f0d] transition-colors flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="text-xs font-mono text-[#625d54] mb-3">
                    {item.category} · {item.date} · {item.readTime}
                  </div>
                  <h2 className="text-xl font-medium text-[#1c1a17] mb-3 leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-sm text-[#625d54] leading-relaxed mb-6">{item.summary}</p>
                </div>
                <div className="pt-4 border-t border-[#e7e3da] flex items-center justify-between text-xs font-medium">
                  <span className="text-[#1c1a17] font-mono tabular-nums">{item.metric}</span>
                  <span className="text-[#485d28] inline-flex items-center gap-1">
                    Read article <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setActiveArticle(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl w-full rounded-lg bg-[#f8f7f4] border border-[#dad6ce] p-8 shadow-2xl max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="text-xs font-mono text-[#625d54]">
                  {activeArticle.category} · {activeArticle.date} · {activeArticle.readTime}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  aria-label="Close article"
                  className="p-1.5 rounded-sm hover:bg-[#e7e3da] text-[#625d54] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h2 className="text-2xl font-medium text-[#1c1a17] mb-5">{activeArticle.title}</h2>
              <div className="space-y-4 text-[15px] text-[#403d36] leading-relaxed mb-8">
                {activeArticle.body.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
              <div className="pt-5 border-t border-[#dad6ce] flex items-center justify-between">
                <Link
                  to="/studio"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#110f0d] text-[#f8f7f4] text-sm font-medium"
                >
                  Try this in Studio <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="px-4 py-2 rounded-sm border border-[#dad6ce] text-sm font-medium text-[#1c1a17] hover:bg-[#e7e3da] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
