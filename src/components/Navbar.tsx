import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  ChevronDown,
  Cpu,
  Database,
  Headphones,
  Layers,
  Menu,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Table2,
  X,
} from 'lucide-react';
import { BotpressLogo } from './BotpressLogo';
import { useAuth } from '../context/AuthContext';

type DropdownKey = 'platform' | 'solutions' | 'resources' | null;

export function Navbar() {
  const [openMenu, setOpenMenu] = useState<DropdownKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const navRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isHomePage = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isTransparent = isHomePage && atTop && !openMenu && !mobileOpen;

  return (
    <>
      {/* Live botpress.com Script 25: desktop mega-menu backdrop darkening & blurring page */}
      <div
        aria-hidden="true"
        onClick={() => setOpenMenu(null)}
        className={`hidden lg:block fixed inset-0 z-40 bg-black/35 backdrop-blur-[4px] transition-opacity duration-200 ease-out ${
          openMenu ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <header
        ref={navRef}
        className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
          isTransparent
            ? 'bg-transparent text-[#090909]'
            : 'bg-[#f1f0ea]/75 text-[#090909] backdrop-blur-md border-b border-[#dad6ce]/70'
        }`}
      >
        <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Official Dark Botpress Brand on Light Beige */}
          <Link
            to="/"
            aria-label="Botpress Home"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4588d4] rounded-md shrink-0"
          >
            <BotpressLogo theme="light" height={24} />
          </Link>

          {/* Zone 2: Botpress Top Navigation (Platform, Solutions, Resources, Docs, Enterprise, Pricing) */}
          <nav
            className="hidden lg:flex items-center gap-6 text-[14px] font-medium text-[#090909]"
            aria-label="Main navigation"
          >
            {/* Platform Mega Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('platform')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'platform' ? null : 'platform')}
                aria-expanded={openMenu === 'platform'}
                className="inline-flex items-center gap-1.5 py-2 whitespace-nowrap shrink-0 text-[#090909] hover:text-[#403d36] transition-colors cursor-pointer"
              >
                <span>Platform</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    openMenu === 'platform' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {openMenu === 'platform' && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    style={{ transformOrigin: 'top center' }}
                    className="absolute left-0 top-full pt-2 z-50"
                  >
                  <div className="w-[740px] rounded-2xl bg-[#f8f7f4] border border-[#dad6ce] shadow-2xl p-5 grid grid-cols-12 gap-5 text-[#050404]">
                    <div className="col-span-8 space-y-3">
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          {
                            to: '/studio',
                            icon: Sparkles,
                            title: 'Botpress Viber',
                            desc: 'Natural language builder',
                          },
                          {
                            to: '/product',
                            icon: Layers,
                            title: 'Botpress Studio',
                            desc: 'Visual AI agent builder',
                          },
                          {
                            to: '/solutions',
                            icon: Bot,
                            title: 'Built by Botpress',
                            desc: 'End-to-end AI agent service',
                          },
                          {
                            to: '/ai-agents',
                            icon: Cpu,
                            title: 'Botpress Engine',
                            desc: 'The AI infrastructure',
                          },
                          {
                            to: '/ai-chatbots',
                            icon: Headphones,
                            title: 'Botpress Voice',
                            desc: 'Voice for your AI agent',
                          },
                          {
                            to: '/product',
                            icon: Database,
                            title: 'Knowledge Bases',
                            desc: 'Docs, URLs & help centers',
                          },
                          {
                            to: '/product',
                            icon: Table2,
                            title: 'Tables',
                            desc: 'Structured agent memory',
                          },
                        ].map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.title}
                              to={item.to}
                              className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#e7e3da]/70 transition-colors"
                            >
                              <Icon className="w-4 h-4 text-[#4588d4] mt-0.5 shrink-0" />
                              <div>
                                <div className="text-[13px] font-medium text-[#050404]">
                                  {item.title}
                                </div>
                                <div className="text-[12px] text-[#625d54] leading-tight mt-0.5">
                                  {item.desc}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>

                      <Link
                        to="/product"
                        className="flex items-center justify-between p-3.5 rounded-xl bg-[#e7e3da] hover:bg-[#dad6ce] border border-[#dad6ce] transition-colors"
                      >
                        <div>
                          <div className="text-[13px] font-medium text-[#050404]">
                            Botpress Desk: the AI helpdesk built for complex support
                          </div>
                          <div className="text-[12px] text-[#625d54] mt-0.5">Learn more</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#050404] shrink-0" />
                      </Link>
                    </div>

                    <div className="col-span-4 border-l border-[#dad6ce] pl-4 flex flex-col justify-between">
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-[#625d54] mb-2.5">
                          Channels & Integrations
                        </div>
                        <div className="space-y-1">
                          {[
                            'Intercom',
                            'Zendesk',
                            'Hubspot',
                            'Salesforce',
                            'Webchat',
                            'WhatsApp',
                            'Slack',
                          ].map((name) => (
                            <Link
                              key={name}
                              to="/integrations"
                              className="block px-2.5 py-1.5 rounded-lg text-[13px] text-[#403d36] hover:text-[#050404] hover:bg-[#e7e3da]/70 transition-colors"
                            >
                              {name}
                            </Link>
                          ))}
                        </div>
                      </div>
                      <Link
                        to="/integrations"
                        className="mt-3 pt-3 border-t border-[#dad6ce] text-[12px] font-medium text-[#29477f] hover:underline inline-flex items-center gap-1"
                      >
                        All channels and integrations
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Solutions Mega Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('solutions')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'solutions' ? null : 'solutions')}
              aria-expanded={openMenu === 'solutions'}
              className="inline-flex items-center gap-1.5 py-2 whitespace-nowrap shrink-0 text-[#090909] hover:text-[#403d36] transition-colors cursor-pointer"
            >
              <span>Solutions</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openMenu === 'solutions' ? 'rotate-180' : ''
                }`}
              />
            </button>

              <AnimatePresence>
                {openMenu === 'solutions' && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    style={{ transformOrigin: 'top center' }}
                    className="absolute left-0 top-full pt-2 z-50"
                  >
                  <div className="w-[620px] rounded-2xl bg-[#f8f7f4] border border-[#dad6ce] shadow-2xl p-5 grid grid-cols-12 gap-5 text-[#050404]">
                    <div className="col-span-7 space-y-2">
                      <Link
                        to="/solutions"
                        className="block p-3 rounded-xl bg-[#e7e3da] hover:bg-[#dad6ce] border border-[#dad6ce] transition-colors"
                      >
                        <div className="text-[13px] font-medium text-[#050404]">
                          AI for Customer Support
                        </div>
                        <div className="text-[12px] text-[#625d54] mt-0.5 leading-snug">
                          Handle every support ticket with AI, not just the easy ones
                        </div>
                      </Link>
                      <div className="grid grid-cols-1 gap-1 pt-1">
                        {[
                          'Escalation & Handoff',
                          'Ticket Enrichment',
                          'AI Actions',
                          'Ticket Deflection',
                          'Ticket Management',
                        ].map((item) => (
                          <Link
                            key={item}
                            to="/solutions"
                            className="px-3 py-1.5 rounded-lg text-[13px] text-[#403d36] hover:text-[#050404] hover:bg-[#e7e3da]/70 transition-colors"
                          >
                            {item}
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="col-span-5 border-l border-[#dad6ce] pl-4 flex flex-col justify-between">
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-[#625d54] mb-2">
                          Industries
                        </div>
                        <div className="space-y-1">
                          {['SaaS', 'Healthcare', 'Education', 'Retail', 'Fintech'].map((ind) => (
                            <Link
                              key={ind}
                              to="/solutions"
                              className="block px-2.5 py-1.5 rounded-lg text-[13px] text-[#403d36] hover:text-[#050404] hover:bg-[#e7e3da]/70 transition-colors"
                            >
                              {ind}
                            </Link>
                          ))}
                        </div>
                      </div>
                      <Link
                        to="/resources"
                        className="mt-4 p-3 rounded-xl bg-[#e7e3da] hover:bg-[#dad6ce] transition-colors"
                      >
                        <div className="text-[12px] font-medium text-[#050404] leading-snug">
                          How hostifAI handles 75% of conversations without humans
                        </div>
                        <div className="text-[11px] text-[#29477f] mt-1">All case studies →</div>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Resources Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('resources')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'resources' ? null : 'resources')}
              aria-expanded={openMenu === 'resources'}
              className="inline-flex items-center gap-1.5 py-2 whitespace-nowrap shrink-0 text-[#090909] hover:text-[#403d36] transition-colors cursor-pointer"
            >
              <span>Resources</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openMenu === 'resources' ? 'rotate-180' : ''
                }`}
              />
            </button>

              <AnimatePresence>
                {openMenu === 'resources' && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    style={{ transformOrigin: 'top center' }}
                    className="absolute left-0 top-full pt-2 z-50"
                  >
                    <div className="w-[460px] rounded-2xl bg-[#f8f7f4] border border-[#dad6ce] shadow-2xl p-4 grid grid-cols-2 gap-2 text-[#050404]">
                      {[
                        { label: 'Docs', to: '/resources' },
                        { label: 'API & Studio', to: '/studio' },
                        { label: 'Blog', to: '/resources' },
                        { label: 'Library', to: '/resources' },
                        { label: 'Become a Partner', to: '/contact' },
                        { label: 'Hire an expert', to: '/contact' },
                      ].map((r) => (
                        <Link
                          key={r.label}
                          to={r.to}
                          className="px-3 py-2 rounded-lg text-[13px] text-[#403d36] hover:text-[#050404] hover:bg-[#e7e3da]/70 transition-colors"
                        >
                          {r.label}
                        </Link>
                      ))}
                      <Link
                        to="/resources"
                        className="col-span-2 mt-1 p-3 rounded-xl bg-[#e7e3da] hover:bg-[#dad6ce] text-[12px] text-[#050404] flex items-center justify-between"
                      >
                        <span>The 10 Best AI Agents for Customer Support</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/resources"
              className="py-2 whitespace-nowrap shrink-0 text-[#090909] hover:text-[#403d36] transition-colors"
            >
              Docs
            </Link>
            <Link
              to="/solutions"
              className="py-2 whitespace-nowrap shrink-0 text-[#090909] hover:text-[#403d36] transition-colors"
            >
              Enterprise
            </Link>
            <Link
              to="/pricing"
              className="py-2 whitespace-nowrap shrink-0 text-[#090909] hover:text-[#403d36] transition-colors"
            >
              Pricing
            </Link>
          </nav>

        {/* Zone 3: Log in (light outline) & Get a demo (solid #050404 button matching .btn_cta-primary in .light) */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="h-[2.4rem] px-3 rounded-[0.4rem] border border-black/20 hover:border-black/50 hover:bg-black/5 text-[13.5px] font-medium text-[#050404] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign out
              </button>
              <Link
                to="/studio"
                className="inline-flex items-center gap-1.5 h-[2.4rem] px-3.5 rounded-[0.4rem] bg-[#050404] hover:bg-[#3c3e3c] text-[#f8f7f4] text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0"
              >
                Open Studio
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center justify-center h-[2.4rem] px-3.5 rounded-[0.4rem] border border-black/25 hover:border-[#050404] hover:bg-black/5 text-[13.6px] font-medium text-[#050404] transition-colors whitespace-nowrap shrink-0"
              >
                Log in
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-1.5 h-[2.4rem] px-3.5 rounded-[0.4rem] bg-[#050404] hover:bg-[#3c3e3c] border border-[#050404] text-[#f8f7f4] text-[13.6px] font-medium transition-colors whitespace-nowrap shrink-0"
              >
                Get a demo
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#090909] hover:bg-black/5 transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="lg:hidden bg-[#f1f0ea] border-t border-[#dad6ce] px-4 py-5 space-y-1 text-[#090909]"
            >
              {[
                { label: 'Platform', to: '/product', icon: Layers },
                { label: 'AI Agents', to: '/ai-agents', icon: Cpu },
                { label: 'AI Chatbots', to: '/ai-chatbots', icon: MessageSquare },
                { label: 'Integrations', to: '/integrations', icon: ShieldCheck },
                { label: 'Solutions', to: '/solutions', icon: Bot },
                { label: 'Docs', to: '/resources', icon: BookOpen },
                { label: 'Pricing', to: '/pricing', icon: Table2 },
                { label: 'Agent Studio', to: '/studio', icon: Sparkles },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="block px-3 py-3 rounded-lg text-[15px] text-[#090909] hover:bg-[#e7e3da]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-4 mt-3 border-t border-[#dad6ce] flex flex-col gap-2.5">
                <Link
                  to="/contact"
                  className="w-full py-2.5 px-4 text-center text-sm font-medium rounded-lg bg-[#050404] text-[#f8f7f4]"
                >
                  Get a demo
                </Link>
                {user ? (
                  <Link
                    to="/studio"
                    className="w-full py-2.5 px-4 text-center text-sm font-medium rounded-lg border border-black/25 text-[#050404]"
                  >
                    Open Studio
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="w-full py-2.5 px-4 text-center text-sm font-medium rounded-lg border border-black/25 text-[#050404]"
                  >
                    Log in
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
