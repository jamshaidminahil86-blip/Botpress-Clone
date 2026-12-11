import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Send } from 'lucide-react';

type HeroFeedEntry =
  | {
      id: string;
      kind: 'user' | 'agent';
      text: string;
      static?: boolean;
    }
  | {
      id: string;
      kind: 'step';
      goPrefix: string;
      goQuote?: string;
      did: string;
      doc: string;
      meta: string;
      early?: boolean;
      done: boolean;
      static?: boolean;
    };

type ScriptStep =
  | { t: 'user'; text: string; read: number }
  | {
      t: 'step';
      goPrefix: string;
      goQuote?: string;
      early?: boolean;
      did: string;
      doc: string;
      meta: string;
      work: number;
    }
  | { t: 'agent'; text: string; read: number };

const HERO_DEMO_SCRIPT: ScriptStep[] = [
  { t: 'user', read: 1300, text: 'Hi, I was billed twice for my subscription this month.' },
  {
    t: 'step',
    goPrefix: 'Running playbook',
    early: true,
    did: 'Ran playbook',
    doc: 'Duplicate charge',
    meta: 'Found 2 charges on Nov 3 · Refunded $29',
    work: 1800,
  },
  {
    t: 'agent',
    read: 2600,
    text: 'Sorry about that! I found two $29 charges on Nov 3 and refunded one. It’ll show up in 3–5 business days.',
  },
  { t: 'user', read: 1300, text: 'Thanks. Can I switch to yearly billing?' },
  {
    t: 'step',
    goPrefix: 'Searching knowledge base for',
    goQuote: 'yearly billing',
    did: 'Found article',
    doc: 'Switching to yearly billing',
    meta: 'Billing · updated 2 days ago',
    work: 1500,
  },
  {
    t: 'agent',
    read: 2600,
    text: 'Yes! Go to Settings › Billing and choose Yearly. You’ll save 20%, and we’ll credit the rest of this month.',
  },
  { t: 'user', read: 1200, text: 'Perfect, thanks!' },
  { t: 'agent', read: 1800, text: 'Happy to help!' },
];

const REPLY_DELAY = 900;
const HOLD_END = 4000;

export function HeroChatDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const feedRef = useRef<HTMLOListElement>(null);

  const [entries, setEntries] = useState<HeroFeedEntry[]>([]);
  const [enteringIds, setEnteringIds] = useState<Record<string, boolean>>({});
  const [goneIds, setGoneIds] = useState<Record<string, boolean>>({});
  const [feedOffset, setFeedOffset] = useState(0);
  const [disableTransition, setDisableTransition] = useState(true);

  const [interactiveMode, setInteractiveMode] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [sending, setSending] = useState(false);
  const [cycleSeed, setCycleSeed] = useState(0);

  const timersRef = useRef<number[]>([]);
  const visibleRef = useRef(true);
  const playingRef = useRef(false);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const placeFeed = useCallback((instant?: boolean) => {
    const win = winRef.current;
    const feed = feedRef.current;
    if (!win || !feed || !feed.children.length) return;
    const winH = win.clientHeight;
    const feedH = feed.offsetHeight;
    const y = Math.min((winH - feedH) / 2, winH - feedH);

    setDisableTransition(Boolean(instant));
    setFeedOffset(y);

    const nextGone: Record<string, boolean> = {};
    Array.from(feed.children).forEach((child) => {
      const el = child as HTMLElement;
      const eid = el.dataset.eid;
      if (eid && el.offsetTop + y < 0) {
        nextGone[eid] = true;
      }
    });
    setGoneIds(nextGone);
  }, []);

  useLayoutEffect(() => {
    placeFeed(entries.length <= 1);
  }, [entries, placeFeed]);

  useEffect(() => {
    const win = winRef.current;
    if (!win || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => placeFeed(true));
    ro.observe(win);
    return () => ro.disconnect();
  }, [placeFeed]);

  const appendAnimatedEntry = useCallback((entry: HeroFeedEntry) => {
    setEntries((prev) => [...prev, entry]);
    if (!entry.static) {
      setEnteringIds((prev) => ({ ...prev, [entry.id]: true }));
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setEnteringIds((prev) => {
            const copy = { ...prev };
            delete copy[entry.id];
            return copy;
          });
        });
      });
    }
  }, []);

  // Official Botpress HeroChat loop
  useEffect(() => {
    if (interactiveMode) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      clearAllTimers();
      setEntries(
        HERO_DEMO_SCRIPT.map((step, i) => {
          const id = `static-${i}`;
          if (step.t === 'step') {
            return {
              id,
              kind: 'step',
              goPrefix: step.goPrefix,
              goQuote: step.goQuote,
              did: step.did,
              doc: step.doc,
              meta: step.meta,
              early: step.early,
              done: true,
              static: true,
            };
          }
          return {
            id,
            kind: step.t,
            text: step.text,
            static: true,
          };
        })
      );
      return;
    }

    const startSequence = () => {
      if (playingRef.current) return;
      playingRef.current = true;
      clearAllTimers();
      setEntries([]);
      setEnteringIds({});
      setGoneIds({});

      let elapsed = 300;
      HERO_DEMO_SCRIPT.forEach((step, idx) => {
        const entryId = `demo-${Date.now()}-${idx}`;
        if (step.t === 'agent') {
          schedule(() => {
            appendAnimatedEntry({ id: entryId, kind: 'agent', text: step.text });
          }, elapsed + REPLY_DELAY);
          elapsed += REPLY_DELAY + step.read;
        } else if (step.t === 'step') {
          schedule(() => {
            appendAnimatedEntry({
              id: entryId,
              kind: 'step',
              goPrefix: step.goPrefix,
              goQuote: step.goQuote,
              did: step.did,
              doc: step.doc,
              meta: step.meta,
              early: step.early,
              done: false,
            });
            schedule(() => {
              setEntries((prev) =>
                prev.map((item) =>
                  item.id === entryId && item.kind === 'step' ? { ...item, done: true } : item
                )
              );
              placeFeed(false);
            }, step.work);
          }, elapsed);
          elapsed += step.work + 450;
        } else {
          schedule(() => {
            appendAnimatedEntry({ id: entryId, kind: 'user', text: step.text });
          }, elapsed);
          elapsed += step.read;
        }
      });

      schedule(() => {
        playingRef.current = false;
        if (visibleRef.current) {
          setCycleSeed((s) => s + 1);
        }
      }, elapsed + HOLD_END);
    };

    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window)) {
      startSequence();
      return () => {
        playingRef.current = false;
        clearAllTimers();
      };
    }

    const io = new IntersectionObserver(
      (list) => {
        visibleRef.current = list[0]?.isIntersecting ?? true;
        if (visibleRef.current && !playingRef.current) {
          startSequence();
        }
      },
      { threshold: 0 }
    );
    io.observe(root);

    return () => {
      playingRef.current = false;
      io.disconnect();
      clearAllTimers();
    };
  }, [interactiveMode, cycleSeed, appendAnimatedEntry, clearAllTimers, placeFeed, schedule]);

  const handleInteractiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || sending) return;

    clearAllTimers();
    playingRef.current = false;

    const firstSwitch = !interactiveMode;
    if (firstSwitch) {
      setInteractiveMode(true);
      setEntries([]);
    }

    setPrompt('');
    setSending(true);

    const userId = `live-u-${Date.now()}`;
    const stepId = `live-s-${Date.now()}`;

    appendAnimatedEntry({ id: userId, kind: 'user', text: trimmed });
    window.setTimeout(() => {
      appendAnimatedEntry({
        id: stepId,
        kind: 'step',
        goPrefix: 'Running agent workflow',
        did: 'Completed workflow',
        doc: 'Knowledge Base & Desk',
        meta: 'Checking policy & tool integrations...',
        early: true,
        done: false,
      });
    }, 180);

    try {
      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          agentType: 'support',
          systemPrompt:
            'You are a Botpress Frontline Support Agent. Resolve support requests concisely, mention specific tool checks or KB actions taken, and state clean escalation rules if human approval is needed.',
          integrations: ['Botpress Desk', 'Knowledge Base', 'Zendesk', 'Stripe'],
        }),
      });
      const data = await res.json();
      const traceMeta = Array.isArray(data.workflowTrace)
        ? data.workflowTrace.slice(0, 3).join(' · ')
        : 'Knowledge Base · Verified';

      setEntries((prev) =>
        prev.map((item) =>
          item.id === stepId && item.kind === 'step'
            ? { ...item, done: true, meta: traceMeta }
            : item
        )
      );

      const agentId = `live-a-${Date.now()}`;
      window.setTimeout(() => {
        appendAnimatedEntry({
          id: agentId,
          kind: 'agent',
          text:
            data.reply ||
            'Resolved via Knowledge Base & Desk handoff rule. Open Studio for full workflow telemetry.',
        });
        setSending(false);
      }, 280);
    } catch {
      setEntries((prev) =>
        prev.map((item) =>
          item.id === stepId && item.kind === 'step'
            ? { ...item, done: true, meta: 'Fallback · Retry requested' }
            : item
        )
      );
      appendAnimatedEntry({
        id: `live-err-${Date.now()}`,
        kind: 'agent',
        text: 'Could not reach Botpress Agent service right now. Please try again.',
      });
      setSending(false);
    }
  };

  const replayDemo = () => {
    clearAllTimers();
    playingRef.current = false;
    setInteractiveMode(false);
    setEntries([]);
    setCycleSeed((s) => s + 1);
  };

  return (
    <div
      ref={rootRef}
      className="relative rounded-[1rem] min-h-[430px] flex flex-col justify-between overflow-hidden shadow-xl border border-white/25"
      style={{
        backgroundColor: '#c9c3b6',
        backgroundImage:
          'url(https://cdn.prod.website-files.com/635c4eeb78332f7971255095/6af4eb752ffaf023fbfa4a39_0b720c0b947447fa501928d32d780b4a_voice-stage-beach.avif)',
        backgroundPosition: '50%',
        backgroundSize: 'cover',
      }}
    >
      {/* Top Frosted Header Bar */}
      <div className="relative z-10 h-[52px] px-4 border-b border-white/30 bg-white/30 backdrop-blur-md flex items-center justify-between text-[#1c1a17]">
        <div className="flex items-center gap-2 text-[12px] uppercase tracking-[0.06em] font-medium">
          <svg className="w-5 h-5" viewBox="0 0 50 50" fill="none" aria-hidden="true">
            <path
              d="M10.9231 21.1929C10.9231 13.6285 17.2255 7.49634 25 7.49634C32.7745 7.49634 39.0769 13.6285 39.0769 21.1929C39.0769 25.219 37.2913 28.8393 34.4488 31.3453C31.9508 29.143 28.6366 27.8011 25 27.8011C21.3636 27.8011 18.0492 29.143 15.5512 31.3453C12.7086 28.8394 10.9231 25.2191 10.9231 21.1929Z"
              fill="currentColor"
            />
            <path
              d="M25 34.8894C28.6365 34.8894 31.9508 33.5475 34.4488 31.3452C37.2913 33.8512 39.0769 37.4714 39.0769 41.4976V42.5036H10.9231V41.4976C10.9231 37.4715 12.7086 33.8513 15.5512 31.3452C18.0491 33.5475 21.3634 34.8894 25 34.8894Z"
              fill="currentColor"
            />
          </svg>
          <span>Support agent</span>
        </div>

        <div className="flex items-center gap-3">
          {interactiveMode && (
            <button
              type="button"
              onClick={replayDemo}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1c1a17]/75 hover:text-[#1c1a17] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Replay demo
            </button>
          )}
          <Link
            to="/studio"
            className="text-[11px] font-medium text-[#1c1a17]/80 hover:text-[#1c1a17] underline"
          >
            Open Studio ↗
          </Link>
        </div>
      </div>

      {/* Animated Botpress HeroChat Conversation Window */}
      <div className="relative flex-1 min-h-[320px] px-5 sm:px-7 py-5 overflow-hidden">
        <div ref={winRef} className="relative w-full h-full min-h-[280px] overflow-hidden">
          <ol
            ref={feedRef}
            style={{
              transform: `translateY(${feedOffset}px)`,
              transition: disableTransition
                ? 'none'
                : 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="hd-hc-feed"
          >
            {entries.map((item) => {
              const isIn = Boolean(enteringIds[item.id]);
              const isGone = Boolean(goneIds[item.id]);

              if (item.kind === 'step') {
                return (
                  <li
                    key={item.id}
                    data-eid={item.id}
                    className={`hd-hc-step ${item.early ? 'is-early' : ''} ${
                      item.done ? 'is-done' : ''
                    } ${item.static ? 'is-static' : ''} ${isIn ? 'is-in' : ''} ${
                      isGone ? 'is-gone' : ''
                    }`}
                  >
                    <span className="hd-hc-check" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <circle className="hd-hc-ring" cx="12" cy="12" r="4.8" />
                        <path className="hd-hc-mark" d="M7.5 12.4l3 3 6-6.4" />
                      </svg>
                    </span>
                    <span className="hd-hc-label">
                      <span className="hd-hc-row">
                        <span className="hd-hc-q">
                          {item.done ? (
                            item.did
                          ) : (
                            <>
                              {item.goPrefix}
                              {item.goQuote && (
                                <>
                                  {' '}
                                  <q className="text-[#1c1a17]">{item.goQuote}</q>
                                </>
                              )}
                            </>
                          )}
                        </span>
                        <b className="hd-hc-chip">{item.doc}</b>
                      </span>
                      <i className="hd-hc-meta">{item.meta}</i>
                    </span>
                  </li>
                );
              }

              const words = item.text.split(' ');
              return (
                <li
                  key={item.id}
                  data-eid={item.id}
                  className={`hd-hc-msg ${
                    item.kind === 'user' ? 'hd-hc-msg--user' : 'hd-hc-msg--agent'
                  } ${item.static ? 'is-static' : ''} ${isIn ? 'is-in' : ''} ${
                    isGone ? 'is-gone' : ''
                  }`}
                >
                  {item.kind === 'agent' && <span className="hd-hc-who">AI agent</span>}
                  {words.map((word, wIdx) => (
                    <React.Fragment key={`${item.id}-w-${wIdx}`}>
                      {wIdx > 0 && ' '}
                      <span
                        className="hd-hc-w"
                        style={{ '--i': wIdx } as React.CSSProperties}
                      >
                        {word}
                      </span>
                    </React.Fragment>
                  ))}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Subtle Interactive Prompt Bar at Bottom of Glass Stage */}
      <form
        onSubmit={handleInteractiveSubmit}
        className="relative z-10 p-3 bg-white/40 backdrop-blur-md border-t border-white/30 flex items-center gap-2"
      >
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask Support agent anything..."
          className="flex-1 h-9 px-3 rounded-lg bg-[#f8f7f4]/90 text-[#1c1a17] placeholder:text-[#625d54] text-[13px] focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !prompt.trim()}
          aria-label="Send message to AI agent"
          className="h-9 px-3 rounded-lg bg-[#110f0d] hover:bg-[#26241f] disabled:opacity-50 text-[#f8f7f4] text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
