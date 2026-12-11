import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Bot,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Workflow,
  Database,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

type AgentTemplateId = 'support' | 'sales' | 'it-helpdesk' | 'custom';

interface StudioMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  workflowTrace?: string[];
  suggestedFollowups?: string[];
  escalateToDesk?: boolean;
  latencyMs?: number;
}

interface StudioSession {
  id: string;
  title: string;
  agentType: AgentTemplateId;
  systemPrompt: string;
  connectedIntegrations: string[];
  messageCount: number;
}

interface WorkflowNode {
  id: string;
  title: string;
  kind: string;
  detail: string;
}

const AVAILABLE_INTEGRATIONS = [
  'Webchat',
  'WhatsApp Business',
  'Zendesk',
  'HubSpot CRM',
  'Stripe',
  'Slack',
  'Shopify',
  'Notion',
  'Jira & Linear',
];

const AGENT_TEMPLATES: Record<
  AgentTemplateId,
  { label: string; prompt: string; kb: string; defaultIntegrations: string[] }
> = {
  support: {
    label: 'Customer Support',
    prompt:
      'Resolve customer billing, subscription, and order tracking inquiries accurately. Cite Knowledge Base policies and escalate disputes over $500 to Botpress Desk.',
    kb: 'Refund Policy: Full refunds within 30 days for annual plans. Duplicate authorizations are reversed automatically within 2-3 business days via Stripe.',
    defaultIntegrations: ['Webchat', 'Stripe', 'Zendesk'],
  },
  sales: {
    label: 'AI Sales Qualifier',
    prompt:
      'Qualify inbound leads on monthly conversation volume, target channels, and security needs. Recommend Botpress Free ($0), Plus ($150/mo), Team ($750/mo), or Enterprise.',
    kb: 'Plans: Free (100 conv/mo), Plus ($150/mo, 250 conv/mo, 3 seats), Team ($750/mo, 1,500 conv/mo, unlimited seats), Enterprise (Custom SLA, SOC 2, HIPAA, SAML SSO).',
    defaultIntegrations: ['Webchat', 'HubSpot CRM', 'Slack'],
  },
  'it-helpdesk': {
    label: 'IT Helpdesk',
    prompt:
      'Assist employees with Okta MFA resets, Slack workspace permissions, VPN troubleshooting, and automated Jira ticket creation.',
    kb: 'IT SLA: Password & MFA resets require employee verification. Hardware requests auto-route to IT-OPS Jira project with 24h SLA.',
    defaultIntegrations: ['Slack', 'Jira & Linear', 'Notion'],
  },
  custom: {
    label: 'Custom Agent',
    prompt:
      'You are a custom Botpress Studio Autonomous Agent. Execute user requests clearly using the configured Knowledge Base and connected integrations.',
    kb: 'Custom workspace knowledge base ready. Edit this text to ground your agent on specific product manuals, FAQs, or pricing rules.',
    defaultIntegrations: ['Webchat', 'Notion'],
  },
};

export function StudioPage() {
  const { user, authReady, resendVerification } = useAuth();
  const [searchParams] = useSearchParams();
  const initialIntegration = searchParams.get('integration');

  const [sessions, setSessions] = useState<StudioSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [agentType, setAgentType] = useState<AgentTemplateId>('support');
  const [systemPrompt, setSystemPrompt] = useState(AGENT_TEMPLATES.support.prompt);
  const [knowledgeContext, setKnowledgeContext] = useState(AGENT_TEMPLATES.support.kb);
  const [connectedIntegrations, setConnectedIntegrations] = useState<string[]>(() => {
    const base = [...AGENT_TEMPLATES.support.defaultIntegrations];
    if (initialIntegration && !base.includes(initialIntegration)) {
      base.push(initialIntegration);
    }
    return base;
  });

  const [workflowGoal, setWorkflowGoal] = useState('');
  const [workflowLoading, setWorkflowLoading] = useState(false);
  const [workflowNodes, setWorkflowNodes] = useState<WorkflowNode[]>([
    { id: 'n1', title: 'Intent Capture', kind: 'Trigger', detail: 'Classify incoming user message' },
    { id: 'n2', title: 'Knowledge Retrieval', kind: 'Knowledge Base', detail: 'Ground answer with citations' },
    { id: 'n3', title: 'Autonomous Tool Action', kind: 'Integration', detail: 'Invoke connected CRM/Billing API' },
    { id: 'n4', title: 'Desk Escalation Check', kind: 'Desk Escalation', detail: 'Route complex cases to humans' },
  ]);

  const [messages, setMessages] = useState<StudioMessage[]>([
    {
      id: 'init_1',
      role: 'assistant',
      content:
        'Botpress Studio Emulator is ready. Configure your instructions, Knowledge Base, or integrations on the left—then test live Gemini-powered conversations here.',
      workflowTrace: ['Emulator Ready', 'Gemini Autonomous Node Active'],
      suggestedFollowups: [
        'I was double-charged on invoice #INV-4092',
        'Which Botpress plan includes unlimited seats?',
        'How do I connect Zendesk to Desk?',
      ],
    },
  ]);

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');

  const canSyncCloud = Boolean(user && user.emailVerified);

  // Load saved sessions from Firestore for verified signed-in users
  useEffect(() => {
    if (!authReady || !canSyncCloud || !user) return;
    let cancelled = false;

    const loadSessions = async () => {
      const path = 'conversations';
      try {
        const q = query(
          collection(db, path),
          where('ownerId', '==', user.uid),
          orderBy('updatedAt', 'desc'),
          limit(15)
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const loaded: StudioSession[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || 'Untitled Agent'),
            agentType: (data.agentType as AgentTemplateId) || 'custom',
            systemPrompt: String(data.systemPrompt || ''),
            connectedIntegrations: Array.isArray(data.connectedIntegrations)
              ? data.connectedIntegrations.map(String)
              : [],
            messageCount: Number(data.messageCount || 0),
          };
        });
        setSessions(loaded);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    };

    void loadSessions();
    return () => {
      cancelled = true;
    };
  }, [authReady, canSyncCloud, user]);

  const selectTemplate = (type: AgentTemplateId) => {
    setAgentType(type);
    setSystemPrompt(AGENT_TEMPLATES[type].prompt);
    setKnowledgeContext(AGENT_TEMPLATES[type].kb);
    setConnectedIntegrations(AGENT_TEMPLATES[type].defaultIntegrations);
  };

  const toggleIntegration = (name: string) => {
    setConnectedIntegrations((prev) => {
      if (prev.includes(name)) return prev.filter((i) => i !== name);
      if (prev.length >= 10) return prev;
      return [...prev, name];
    });
  };

  const createNewSession = async (firstUserText?: string): Promise<string> => {
    const sessionId = `sess_${Date.now()}`;
    const title = (firstUserText || `${AGENT_TEMPLATES[agentType].label} Session`).slice(0, 100);
    const newSession: StudioSession = {
      id: sessionId,
      title,
      agentType,
      systemPrompt,
      connectedIntegrations,
      messageCount: 0,
    };

    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(sessionId);

    if (canSyncCloud && user) {
      const path = `conversations/${sessionId}`;
      try {
        await setDoc(doc(db, 'conversations', sessionId), {
          sessionId,
          ownerId: user.uid,
          title,
          agentType,
          systemPrompt: systemPrompt.slice(0, 2000),
          connectedIntegrations: connectedIntegrations.slice(0, 10),
          messageCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }

    return sessionId;
  };

  const openSession = async (session: StudioSession) => {
    setActiveSessionId(session.id);
    setAgentType(session.agentType);
    setSystemPrompt(session.systemPrompt);
    setConnectedIntegrations(session.connectedIntegrations);

    if (!canSyncCloud || !user) return;
    const path = `conversations/${session.id}/messages`;
    try {
      const q = query(
        collection(db, 'conversations', session.id, 'messages'),
        where('ownerId', '==', user.uid),
        orderBy('createdAt', 'asc'),
        limit(50)
      );
      const snap = await getDocs(q);
      const loadedMsgs: StudioMessage[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          role: data.role as 'user' | 'assistant',
          content: String(data.content || ''),
          workflowTrace: data.workflowStep ? String(data.workflowStep).split(' -> ') : undefined,
        };
      });
      setMessages(
        loadedMsgs.length > 0
          ? loadedMsgs
          : [
              {
                id: 'empty',
                role: 'assistant',
                content: 'Session loaded. Send a message to continue testing this agent.',
              },
            ]
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  };

  const removeSession = async (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    if (activeSessionId === sessionId) {
      setActiveSessionId('');
      setMessages([
        {
          id: 'reset',
          role: 'assistant',
          content: 'Started a fresh emulator session.',
        },
      ]);
    }
    if (canSyncCloud && user) {
      try {
        await deleteDoc(doc(db, 'conversations', sessionId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `conversations/${sessionId}`);
      }
    }
  };

  const generateCustomWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workflowGoal.trim() || workflowLoading) return;
    setWorkflowLoading(true);
    setStatusNotice('');
    try {
      const res = await fetch('/api/agent/workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: workflowGoal.trim(),
          integrations: connectedIntegrations,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Workflow generation failed.');
      if (Array.isArray(data.nodes)) setWorkflowNodes(data.nodes);
      if (typeof data.systemPrompt === 'string' && data.systemPrompt.trim()) {
        setSystemPrompt(data.systemPrompt.trim());
      }
      setStatusNotice(`Generated workflow: ${data.workflowName || 'Custom Flow'}`);
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Unable to generate workflow.');
    } finally {
      setWorkflowLoading(false);
    }
  };

  const handleSend = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || sending) return;

    let sessionId = activeSessionId;
    if (!sessionId) {
      sessionId = await createNewSession(trimmed);
    }

    const userMsgId = `msg_u_${Date.now()}`;
    const userMsg: StudioMessage = { id: userMsgId, role: 'user', content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setSending(true);

    if (canSyncCloud && user) {
      const msgPath = `conversations/${sessionId}/messages/${userMsgId}`;
      try {
        await setDoc(doc(db, 'conversations', sessionId, 'messages', userMsgId), {
          messageId: userMsgId,
          ownerId: user.uid,
          role: 'user',
          content: trimmed.slice(0, 8000),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, msgPath);
      }
    }

    try {
      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
          agentType,
          systemPrompt,
          knowledgeContext,
          integrations: connectedIntegrations,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to get AI response.');

      const botMsgId = `msg_a_${Date.now()}`;
      const botMsg: StudioMessage = {
        id: botMsgId,
        role: 'assistant',
        content: data.reply,
        workflowTrace: data.workflowTrace,
        suggestedFollowups: data.suggestedFollowups,
        escalateToDesk: data.escalateToDesk,
        latencyMs: data.latencyMs,
      };
      setMessages((prev) => [...prev, botMsg]);

      if (canSyncCloud && user) {
        const botPath = `conversations/${sessionId}/messages/${botMsgId}`;
        try {
          await setDoc(doc(db, 'conversations', sessionId, 'messages', botMsgId), {
            messageId: botMsgId,
            ownerId: user.uid,
            role: 'assistant',
            content: String(data.reply || '').slice(0, 8000),
            workflowStep: Array.isArray(data.workflowTrace)
              ? data.workflowTrace.join(' -> ').slice(0, 200)
              : 'Autonomous Node',
            createdAt: serverTimestamp(),
          });
          await updateDoc(doc(db, 'conversations', sessionId), {
            messageCount: nextMessages.length + 1,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, botPath);
        }
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'assistant',
          content: err instanceof Error ? err.message : 'Unable to execute agent request.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#090B0F] text-white flex flex-col">
      {/* Studio Top Context Bar */}
      <div className="border-b border-white/10 bg-[#10131A] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-xs">
          <span className="font-semibold text-white">Botpress Agent Studio</span>
          <span className="text-slate-500">/</span>
          <span className="font-mono text-[#60A5FA]">{AGENT_TEMPLATES[agentType].label}</span>
          {user ? (
            <span className="text-slate-400">
              · {user.email} {user.emailVerified ? '(Cloud Sync Active)' : '(Local Session)'}
            </span>
          ) : (
            <span className="text-slate-400">
              · Guest Sandbox (
              <Link to="/login" className="text-[#60A5FA] hover:underline">
                Sign in to save history
              </Link>
              )
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {user && !user.emailVerified && (
            <button
              type="button"
              onClick={() => void resendVerification().then(() => setStatusNotice('Verification email sent.'))}
              className="text-xs px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-200 cursor-pointer"
            >
              Verify email for cloud sync
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setActiveSessionId('');
              setMessages([
                {
                  id: `new_${Date.now()}`,
                  role: 'assistant',
                  content: 'New conversation started. Send a prompt below to test your agent.',
                },
              ]);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3276EA] hover:bg-[#2563EB] text-xs font-medium text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Session
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="bg-[#3276EA]/15 border-b border-[#3276EA]/40 px-6 py-2 text-xs text-[#93C5FD] flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {statusNotice}
        </div>
      )}

      {/* Main 3-Pane Studio Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Pane 1: Saved Sessions & Templates */}
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0D1017] p-4 space-y-6">
          <div>
            <div className="text-xs font-semibold text-slate-400 mb-2.5">Agent Templates</div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
              {(Object.keys(AGENT_TEMPLATES) as AgentTemplateId[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectTemplate(key)}
                  className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    agentType === key
                      ? 'bg-[#3276EA] text-white'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {AGENT_TEMPLATES[key].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-400 mb-2.5">
              Conversation History ({sessions.length})
            </div>
            {sessions.length === 0 ? (
              <div className="text-xs text-slate-500 p-3 rounded-lg border border-white/5 bg-white/[0.02]">
                Send a message in the emulator to start a saved conversation session.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs border transition-colors ${
                      activeSessionId === s.id
                        ? 'border-[#3276EA] bg-[#3276EA]/15 text-white'
                        : 'border-white/5 bg-white/[0.02] text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => void openSession(s)}
                      className="text-left flex-1 truncate cursor-pointer"
                    >
                      {s.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeSession(s.id)}
                      aria-label="Delete session"
                      className="text-slate-500 hover:text-red-400 opacity-70 group-hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Pane 2: Flow & Knowledge Configuration */}
        <section className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#090B0F] p-5 space-y-5 overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Autonomous Node Instructions
            </label>
            <textarea
              rows={3}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#10131A] border border-white/10 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3276EA]"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-1.5">
              <Database className="w-3.5 h-3.5 text-[#60A5FA]" />
              Knowledge Base Snippet
            </label>
            <textarea
              rows={3}
              value={knowledgeContext}
              onChange={(e) => setKnowledgeContext(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#10131A] border border-white/10 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3276EA]"
            />
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-300 mb-2">
              Connected Integrations ({connectedIntegrations.length}/10)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABLE_INTEGRATIONS.map((name) => {
                const active = connectedIntegrations.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleIntegration(name)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#3276EA]/20 border-[#3276EA] text-[#93C5FD]'
                        : 'bg-[#10131A] border-white/10 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Workflow Generator + Canvas Nodes */}
          <div className="pt-3 border-t border-white/10">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-2">
              <Workflow className="w-3.5 h-3.5 text-[#60A5FA]" />
              Visual Workflow Blueprint
            </div>
            <form onSubmit={generateCustomWorkflow} className="flex gap-2 mb-3">
              <input
                type="text"
                value={workflowGoal}
                onChange={(e) => setWorkflowGoal(e.target.value)}
                placeholder="Describe workflow goal to generate..."
                className="flex-1 px-3 py-1.5 rounded-lg bg-[#10131A] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#3276EA]"
              />
              <button
                type="submit"
                disabled={workflowLoading || !workflowGoal.trim()}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-50 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                {workflowLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3 text-[#60A5FA]" />}
                Generate
              </button>
            </form>

            <div className="space-y-2">
              {workflowNodes.map((node, idx) => (
                <div
                  key={node.id || idx}
                  className="p-2.5 rounded-lg bg-[#10131A] border border-white/10 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-mono text-[#60A5FA]">
                      0{idx + 1} · {node.kind}
                    </div>
                    <div className="text-xs font-medium text-white">{node.title}</div>
                    <div className="text-[11px] text-slate-400">{node.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pane 3: Live Gemini Agent Chat Emulator */}
        <section className="lg:col-span-5 bg-[#0B0D13] flex flex-col min-h-[540px]">
          <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium text-white">Live Agent Emulator</span>
            <span className="font-mono">Gemini Reasoning Engine</span>
          </div>

          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#3276EA] text-white rounded-br-sm'
                      : 'bg-[#131722] border border-white/10 text-slate-100 rounded-bl-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {msg.workflowTrace && msg.workflowTrace.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-white/10 space-y-1">
                      <div className="text-[10px] font-mono text-slate-400">
                        Workflow Trace {msg.latencyMs ? `· ${msg.latencyMs}ms` : ''}
                      </div>
                      <div className="text-[11px] font-mono text-[#93C5FD]">
                        {msg.workflowTrace.join(' → ')}
                      </div>
                    </div>
                  )}

                  {msg.escalateToDesk && (
                    <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-amber-300">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Flagged for Botpress Desk human handoff
                    </div>
                  )}
                </div>

                {msg.suggestedFollowups && msg.suggestedFollowups.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-w-[90%]">
                    {msg.suggestedFollowups.map((followup) => (
                      <button
                        key={followup}
                        type="button"
                        onClick={() => void handleSend(followup)}
                        className="text-xs px-2.5 py-1 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-slate-300 transition-colors cursor-pointer"
                      >
                        {followup}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-[#3276EA]" />
                Running Autonomous Node & Knowledge Base lookup...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend(input);
            }}
            className="p-4 border-t border-white/10 bg-[#10131A] flex items-center gap-2.5"
          >
            <Bot className="w-5 h-5 text-[#60A5FA] shrink-0" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Send a prompt to test your AI agent..."
              className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#3276EA]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#3276EA] hover:bg-[#2563EB] disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Send
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
