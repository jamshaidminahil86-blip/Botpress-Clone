import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

export function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');
  const [language, setLanguage] = useState('English');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!newsletterEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }
    setSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <footer className="relative z-10 bg-[#050404] text-[#f8f7f4] border-t border-[#26241f]">
      <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-10">
          {/* Left: share icon and newsletter */}
          <div className="lg:col-span-4 flex flex-col gap-14">
            <div className="flex h-16 w-16 items-center justify-center rounded-[14px] bg-[#ece9df] text-[#050404]">
              <svg className="h-9 w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="18" cy="5" r="2.5" fill="currentColor" stroke="none" />
                <circle cx="6" cy="12" r="2.5" fill="currentColor" stroke="none" />
                <circle cx="18" cy="19" r="2.5" fill="currentColor" stroke="none" />
                <path d="M8.2 10.9 15.8 6.1M8.2 13.1l7.6 4.8" strokeLinecap="round" />
              </svg>
            </div>

            <div className="max-w-[310px] space-y-3">
                <p className="text-[15px] text-[#e8ebe6] leading-snug">
                  Sign up for our newsletter on AI customer support
                </p>

                {subscribed ? (
                  <div className="flex items-center gap-2.5 text-sm text-[#dad6ce] py-2">
                    <span className="w-5 h-5 rounded-full bg-[#e66b36] text-[#f8f7f4] flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                    <span>Thanks for subscribing to Botpress updates.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="space-y-2.5" noValidate>
                    <input
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Work email"
                      aria-label="Work email"
                      className="w-full h-[48px] px-4 rounded-[10px] border border-[#d3d5ce] bg-[#eaebe4] text-[#14161a] placeholder:text-[#7a7d74] text-[15px] focus:outline-none focus:border-[#14161a]"
                    />
                    {error && <p className="text-xs text-[#d39698]">{error}</p>}
                    <button
                      type="submit"
                      className="w-full h-[48px] px-6 rounded-[10px] bg-[#f16a36] hover:bg-[#ed7b49] text-[#050404] text-[15px] font-normal transition-colors cursor-pointer"
                    >
                      Submit
                    </button>
                  </form>
                )}
            </div>
          </div>

          {/* Existing footer link columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-12 text-[15px]">
            <div>
              <h3 className="text-[14px] font-normal text-[#8b857c] mb-4">
                Platform
              </h3>
              <ul className="space-y-2.5 text-[#f1f0ea]">
                <li><Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link to="/product" className="hover:text-white transition-colors">AI-native Helpdesk</Link></li>
                <li><Link to="/studio" className="hover:text-white transition-colors">Agent Studio</Link></li>
                <li><Link to="/ai-agents" className="hover:text-white transition-colors">Autonomous Engine</Link></li>
                <li><Link to="/product" className="hover:text-white transition-colors">Knowledge Bases</Link></li>
                <li><Link to="/product" className="hover:text-white transition-colors">Tables</Link></li>
              </ul>
              <h3 className="text-[14px] font-normal text-[#8b857c] mt-12 mb-4">
                Community
              </h3>
              <ul className="space-y-2.5 text-[#f1f0ea]">
                <li><Link to="/contact" className="hover:text-white transition-colors">Partners & Affiliates</Link></li>
                <li><Link to="/resources" className="hover:text-white transition-colors">Discord</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[14px] font-normal text-[#8b857c] mb-4">
                Hub
              </h3>
              <ul className="space-y-2.5 text-[#f1f0ea]">
                <li><Link to="/integrations" className="hover:text-white transition-colors">Integrations</Link></li>
                <li><Link to="/ai-chatbots" className="hover:text-white transition-colors">Channels</Link></li>
                <li><Link to="/ai-agents" className="hover:text-white transition-colors">LLMs</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Talk to our Team</Link></li>
                <li><Link to="/resources" className="hover:text-white transition-colors">Documentation</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Hire an Expert</Link></li>
              </ul>
              <h3 className="text-[14px] font-normal text-[#8b857c] mt-12 mb-4">
                Company
              </h3>
              <ul className="space-y-2.5 text-[#f1f0ea]">
                <li><Link to="/solutions" className="hover:text-white transition-colors">About</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link to="/pricing" className="hover:text-white transition-colors">Legal</Link></li>
                <li><Link to="/pricing" className="hover:text-white transition-colors">Privacy</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[14px] font-normal text-[#8b857c] mb-4">
                Resources
              </h3>
              <ul className="space-y-2.5 text-[#f1f0ea]">
                <li><Link to="/resources" className="hover:text-white transition-colors">Videos</Link></li>
                <li><Link to="/solutions" className="hover:text-white transition-colors">Customer Stories</Link></li>
                <li><Link to="/studio" className="hover:text-white transition-colors">API Reference</Link></li>
                <li><Link to="/resources" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link to="/solutions" className="hover:text-white transition-colors">Status</Link></li>
                <li><Link to="/solutions" className="hover:text-white transition-colors">Trust Center</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-col gap-8 text-xs text-[#8b857c]">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-4" aria-label="Social media">
              <a href="https://github.com/botpress" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-[#f8f7f4] transition-colors">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 1.667c-5.78 0-10.2 4.387-10.2 10.166 0 4.621 2.908 8.575 7.062 9.967.534.096.721-.233.721-.504 0-.258-.012-1.683-.012-2.558 0 0-2.917.625-3.529-1.242 0 0-.475-1.212-1.158-1.525 0 0-.954-.654.067-.641 0 0 1.037.083 1.608 1.075.912 1.608 2.441 1.145 3.037.87.096-.666.367-1.129.667-1.404-2.329-.258-4.679-.6-4.679-4.533 0-1.129.317-1.7.996-2.437-.11-.27-.467-1.38.108-2.805 0 0 .887-.279 2.9 1.067a9.9 9.9 0 0 1 2.662-.354c.904 0 1.817.121 2.663.354 2.012-1.35 2.896-1.067 2.896-1.067.575 1.425.217 2.534.108 2.805.679.737 1.079 1.308 1.079 2.437 0 3.946-2.442 4.271-4.767 4.525.379.325.704.95.704 1.925 0 1.392-.012 2.908-.012 3.237 0 .271.188.604.721.504 4.154-1.392 7.062-5.346 7.062-9.967 0-5.779-4.421-10.166-10.2-10.166Z" />
                </svg>
              </a>
              <a href="https://www.linkedin.com/company/botpress/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-[#f8f7f4] transition-colors">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M5.32 7.75H2.25V21h3.07V7.75ZM3.79 2A1.79 1.79 0 1 0 3.79 5.58 1.79 1.79 0 0 0 3.79 2ZM21.75 13.14c0-3.99-2.13-5.85-4.97-5.85-2.29 0-3.31 1.26-3.89 2.14V7.75H9.82V21h3.07v-6.56c0-1.73.33-3.41 2.48-3.41 2.12 0 2.15 1.98 2.15 3.52V21h3.07l1.16-7.86Z" />
                </svg>
              </a>
              <a href="https://www.youtube.com/@Botpress" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:text-[#f8f7f4] transition-colors">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21.582 7.186a2.506 2.506 0 0 0-1.768-1.768C18.254 5 12 5 12 5s-6.254 0-7.814.418A2.506 2.506 0 0 0 2.418 7.186C2 8.746 2 12 2 12s0 3.254.418 4.814a2.506 2.506 0 0 0 1.768 1.768C5.746 19 12 19 12 19s6.254 0 7.814-.418a2.506 2.506 0 0 0 1.768-1.768C22 15.254 22 12 22 12s0-3.254-.418-4.814ZM10 15.464V8.536L16 12l-6 3.464Z" />
                </svg>
              </a>
            </div>
            <p className="whitespace-nowrap text-[#d1cec6]">© 2026 Botpress</p>
          </div>
          <label className="relative inline-flex items-center">
            <span className="sr-only">Language selector</span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              aria-label="Select language"
              className="h-9 min-w-[105px] appearance-none rounded-[4px] border border-[#37332c] bg-[#0e0d0c] px-3 pr-9 text-sm text-[#dad6ce] outline-none transition-colors hover:border-[#625d54] focus:border-[#9bb1c8]"
            >
              <option value="English">English</option>
              <option value="Français">Français</option>
              <option value="Español">Español</option>
              <option value="Deutsch">Deutsch</option>
              <option value="Português">Português</option>
            </select>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="pointer-events-none absolute right-3 h-4 w-4 text-[#9b958b]"
            >
              <path d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.18l3.71-3.95a.75.75 0 1 1 1.08 1.04l-4.25 4.52a.75.75 0 0 1-1.08 0L5.21 8.27a.75.75 0 0 1 .02-1.06Z" />
            </svg>
          </label>
        </div>
      </div>
    </footer>
  );
}
