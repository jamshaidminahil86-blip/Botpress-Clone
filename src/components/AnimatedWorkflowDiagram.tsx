import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { Bot, Database, Inbox, Webhook, CheckCircle2 } from 'lucide-react';

export function AnimatedCounter({
  target,
  prefix = '',
  suffix = '',
  decimals = 0,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target);
      return;
    }

    let frameId = 0;
    const duration = 900;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(target * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, target]);

  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

const CANVAS_NODES = [
  {
    id: 'trigger',
    title: 'Inbound Ticket',
    subtitle: 'Webchat · WhatsApp',
    icon: Webhook,
    payload: '{ "intent": "refund_request", "invoice": "INV-4092" }',
  },
  {
    id: 'autonomous',
    title: 'Autonomous Node',
    subtitle: 'Reasoning & Policy',
    icon: Bot,
    payload: '{ "policy": "duplicate_charge", "eligible": true }',
  },
  {
    id: 'knowledge',
    title: 'Knowledge & Tools',
    subtitle: 'Stripe · Knowledge Base',
    icon: Database,
    payload: '{ "action": "stripe.refund", "amount": "$150.00" }',
  },
  {
    id: 'desk',
    title: 'Desk Resolution',
    subtitle: 'Confirmed or Escalated',
    icon: Inbox,
    payload: '{ "status": "resolved", "handoff": false }',
  },
];

export function AnimatedWorkflowDiagram() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CANVAS_NODES.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, []);

  const activeNode = CANVAS_NODES[activeIndex];

  return (
    <div className="rounded-3xl border border-[#E5E4DF] bg-[#F6F5F1] p-6 sm:p-8 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-7">
        <div>
          <div className="text-xs font-mono text-[#3276EA] mb-1">Botpress Studio Canvas</div>
          <h3 className="text-lg font-bold text-[#111111]">
            Interactive Autonomous Flow Execution
          </h3>
        </div>
        <div className="text-xs text-[#5C5F66]">
          Click any node to inspect its live state transition
        </div>
      </div>

      {/* Node Graph with Animated SVG Connectors */}
      <div className="relative">
        {/* Desktop Curved SVG Beams */}
        <svg
          className="hidden lg:block absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-16 pointer-events-none z-0"
          viewBox="0 0 1000 80"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {[
            'M 120 40 C 200 10, 260 70, 360 40',
            'M 380 40 C 460 10, 520 70, 620 40',
            'M 640 40 C 720 10, 780 70, 880 40',
          ].map((path, idx) => (
            <g key={path}>
              <path d={path} stroke="#D9D7D0" strokeWidth="2" fill="none" />
              <motion.path
                d={path}
                stroke="#3276EA"
                strokeWidth="2.5"
                fill="none"
                strokeDasharray="8 8"
                animate={{ strokeDashoffset: [0, -32] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
                opacity={activeIndex >= idx ? 0.95 : 0.3}
              />
            </g>
          ))}
        </svg>

        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CANVAS_NODES.map((node, idx) => {
            const Icon = node.icon;
            const isActive = idx === activeIndex;
            const isPassed = idx < activeIndex;
            return (
              <motion.button
                key={node.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                animate={{
                  y: isActive ? -4 : 0,
                  scale: isActive ? 1.02 : 1,
                }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className={`text-left p-5 rounded-2xl border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white border-[#3276EA] shadow-[0_12px_30px_rgba(50,118,234,0.12)]'
                    : 'bg-white/95 border-[#E5E4DF] hover:border-[#C9C7BF]'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-[#3276EA] text-white'
                        : isPassed
                        ? 'bg-[#3276EA]/15 text-[#3276EA]'
                        : 'bg-[#F6F5F1] text-[#111111]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-mono text-[#5C5F66]">
                    {isPassed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#3276EA]" />
                    ) : (
                      `0${idx + 1}`
                    )}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#111111]">{node.title}</div>
                <div className="text-xs text-[#5C5F66] mt-0.5">{node.subtitle}</div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Live Inspected Node Payload */}
      <motion.div
        key={activeNode.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="mt-6 p-4 rounded-xl bg-[#111111] text-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="text-xs font-mono">
          <span className="text-[#60A5FA]">{activeNode.title} Output:</span>{' '}
          <span className="text-slate-300">{activeNode.payload}</span>
        </div>
        <div className="text-[11px] font-mono text-slate-400 whitespace-nowrap">
          Step 0{activeIndex + 1} / 04
        </div>
      </motion.div>
    </div>
  );
}
