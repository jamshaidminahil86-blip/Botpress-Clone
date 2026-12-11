import React, { useState } from 'react';
import { CheckCircle2, Loader2, Mail, MessageSquare, ShieldCheck } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

export function ContactPage() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [workEmail, setWorkEmail] = useState(user?.email || '');
  const [company, setCompany] = useState('');
  const [monthlyVolume, setMonthlyVolume] = useState('1,000 - 10,000 conversations/mo');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [referenceId, setReferenceId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !workEmail.trim() || !company.trim() || !message.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          workEmail: workEmail.trim(),
          company: company.trim(),
          monthlyVolume,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Submission failed.');
      }

      if (user && user.emailVerified) {
        const submissionId = `sub_${Date.now()}`;
        try {
          await setDoc(doc(db, 'contactSubmissions', submissionId), {
            submissionId,
            ownerId: user.uid,
            fullName: fullName.trim().slice(0, 120),
            workEmail: workEmail.trim().slice(0, 254),
            company: company.trim().slice(0, 120),
            monthlyVolume: monthlyVolume.slice(0, 60),
            message: message.trim().slice(0, 3000),
            createdAt: serverTimestamp(),
          });
        } catch {
          // Server confirmation already succeeded
        }
      }

      setReferenceId(data.referenceId || 'BP-CONFIRMED');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#eceae2] text-[#1c1a17] min-h-screen">
      {/* Light Warm Beige Hero */}
      <section className="bg-[#f1f0ea] text-[#050404] pt-24 pb-16 border-b border-[#dad6ce]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#485d28] mb-3">
            Contact & Demo
          </p>
          <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-medium tracking-[-0.03em] leading-[1.06] text-balance max-w-2xl">
            Bring us your toughest tickets.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#625d54] max-w-2xl leading-relaxed">
            Book a tailored walkthrough with a Botpress Solutions Architect, request our SOC 2 security dossier, or scope a Built For You rollout.
          </p>
        </div>
      </section>

      <section className="relative isolate">
        <div className="bp-paper-grain absolute inset-0 -z-10" aria-hidden="true" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#1c1a17]">
            What we cover in a 30-minute architecture session
          </h2>

          <div className="space-y-5 text-sm text-[#403d36]">
            <div className="flex items-start gap-3.5">
              <MessageSquare className="w-5 h-5 text-[#485d28] mt-0.5 shrink-0" />
              <div>
                <div className="font-medium text-[#1c1a17]">Live Sandbox Architecture</div>
                <div className="text-[#625d54] mt-0.5">
                  Bring your real workflows and knowledge docs for a live resolution benchmark.
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-[#485d28] mt-0.5 shrink-0" />
              <div>
                <div className="font-medium text-[#1c1a17]">Enterprise Security Package</div>
                <div className="text-[#625d54] mt-0.5">
                  Request our SOC 2 Type II report, DPA, and zero-data-retention LLM specs.
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-[#485d28] mt-0.5 shrink-0" />
              <div>
                <div className="font-medium text-[#1c1a17]">3–5 Day Channel Integration</div>
                <div className="text-[#625d54] mt-0.5">
                  See how Zendesk, Intercom, Shopify, and WhatsApp go live without ripping out your stack.
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-lg bg-[#050404] text-[#f8f7f4] border border-[#26241f]">
            <p className="font-['Kameron',serif] text-lg leading-snug text-[#f8f7f4]">
              "We stopped hiring seasonal contractors just to clear backlog. Botpress handles the spikes."
            </p>
            <div className="mt-3 text-xs font-mono text-[#9bb1c8]">
              Andrew Dell · Customer Operations
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-lg bg-[#f8f7f4] border border-[#dad6ce] p-8 shadow-sm">
          {referenceId ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="w-12 h-12 text-[#485d28] mx-auto mb-4" />
              <h2 className="text-2xl font-medium text-[#1c1a17] mb-2">Inquiry received</h2>
              <p className="text-sm text-[#625d54] max-w-md mx-auto mb-4">
                Thank you, {fullName}. A Botpress Solutions Architect will respond to{' '}
                <span className="font-medium text-[#1c1a17]">{workEmail}</span> within 1 business day.
              </p>
              <div className="inline-block px-3 py-1.5 rounded-sm bg-[#eceae2] border border-[#dad6ce] font-mono text-xs text-[#1c1a17] mb-6">
                Reference ID: {referenceId}
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setReferenceId('');
                    setMessage('');
                  }}
                  className="px-4 py-2 rounded-sm border border-[#dad6ce] bg-white hover:bg-[#e7e3da] text-sm font-medium text-[#1c1a17] cursor-pointer transition-colors"
                >
                  Submit another inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <h2 className="text-xl font-medium text-[#1c1a17] mb-1">Request a demo</h2>
                <p className="text-xs text-[#625d54]">All fields marked with * are required.</p>
              </div>

              {error && (
                <div className="p-3.5 rounded-sm bg-red-50 border border-red-200 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#1c1a17] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full px-3.5 py-2.5 rounded-sm border border-[#dad6ce] bg-white text-sm text-[#1c1a17] focus:outline-none focus:border-[#110f0d]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#1c1a17] mb-1.5">
                    Work Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full px-3.5 py-2.5 rounded-sm border border-[#dad6ce] bg-white text-sm text-[#1c1a17] focus:outline-none focus:border-[#110f0d]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-company" className="block text-xs font-medium text-[#1c1a17] mb-1.5">
                    Company *
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Acme Corp"
                    className="w-full px-3.5 py-2.5 rounded-sm border border-[#dad6ce] bg-white text-sm text-[#1c1a17] focus:outline-none focus:border-[#110f0d]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-volume" className="block text-xs font-medium text-[#1c1a17] mb-1.5">
                    Monthly Conversations
                  </label>
                  <select
                    id="contact-volume"
                    value={monthlyVolume}
                    onChange={(e) => setMonthlyVolume(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-sm border border-[#dad6ce] bg-white text-sm text-[#1c1a17] focus:outline-none focus:border-[#110f0d]"
                  >
                    <option>Under 1,000 conversations/mo</option>
                    <option>1,000 - 10,000 conversations/mo</option>
                    <option>10,000 - 50,000 conversations/mo</option>
                    <option>50,000+ conversations/mo</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#1c1a17] mb-1.5">
                  How can we help? *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your target channels, CRM integrations, or ticket deflection goals..."
                  className="w-full px-3.5 py-2.5 rounded-sm border border-[#dad6ce] bg-white text-sm text-[#1c1a17] focus:outline-none focus:border-[#110f0d]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-5 rounded-sm bg-[#110f0d] hover:bg-[#26241f] disabled:opacity-50 text-[#f8f7f4] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Get a demo
              </button>
            </form>
          )}
          </div>
        </div>
      </section>
    </div>
  );
}
