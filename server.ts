import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || /^MY_|PLACEHOLDER|EXAMPLE/i.test(apiKey)) {
    const error = new Error('GEMINI_API_KEY is missing or not configured.');
    (error as Error & { statusCode?: number }).statusCode = 503;
    throw error;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeGeminiMessage(message: string): string {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return message;
  return message.split(apiKey).join('[REDACTED]');
}

function getGeminiError(error: unknown): { statusCode: number; message: string; detail: string } {
  if (error && typeof error === 'object') {
    const candidate = error as {
      status?: number;
      statusCode?: number;
      code?: number | string;
      message?: string;
    };
    const status =
      typeof candidate.status === 'number'
        ? candidate.status
        : typeof candidate.statusCode === 'number'
          ? candidate.statusCode
          : typeof candidate.code === 'number'
            ? candidate.code
            : undefined;
    const rawDetail =
      typeof candidate.message === 'string'
        ? candidate.message
        : error instanceof Error
          ? error.message
          : 'Unknown Gemini API error';
    const detail = sanitizeGeminiMessage(rawDetail);

    if (status === 400) {
      return { statusCode: 400, message: 'Gemini rejected the request format or parameters.', detail };
    }
    if (status === 401) {
      return { statusCode: 502, message: 'Gemini authentication failed. Check GEMINI_API_KEY.', detail };
    }
    if (status === 403) {
      return { statusCode: 502, message: 'Gemini API access is denied or the API is not enabled.', detail };
    }
    if (status === 404) {
      return { statusCode: 502, message: `Gemini model "${GEMINI_MODEL}" is unavailable. Check GEMINI_MODEL.`, detail };
    }
    if (status === 429) {
      return { statusCode: 429, message: 'Gemini quota or rate limit exceeded. Try again later.', detail };
    }
    if (status && status >= 500) {
      return { statusCode: 502, message: 'Gemini is currently unavailable. Try again later.', detail };
    }

    return {
      statusCode: 502,
      message: 'Gemini API request failed. Check GEMINI_API_KEY and GEMINI_MODEL.',
      detail,
    };
  }
  return {
    statusCode: 502,
    message: 'Gemini API request failed. Check GEMINI_API_KEY and GEMINI_MODEL.',
    detail: 'Unknown Gemini API error',
  };
}

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

const AGENT_PERSONAS: Record<string, string> = {
  support:
    'You are a Botpress Autonomous Customer Support Agent. You resolve billing, order tracking, onboarding, and account issues accurately, cite relevant knowledge base articles, and escalate cleanly to Desk when human intervention is requested.',
  sales:
    'You are a Botpress AI Sales & Lead Qualification Agent. You qualify inbound prospects, answer pricing and enterprise security questions (SOC2, GDPR, SSO), recommend the right Botpress plan (Free, Plus, Team, Enterprise), and help book demos.',
  'it-helpdesk':
    'You are a Botpress Internal IT & Operations Agent. You help employees troubleshoot Okta/SSO, Jira tickets, Slack access, VPN resets, and device provisioning via automated workflow integrations.',
  custom:
    'You are a custom Botpress Studio AI Agent built with Autonomous Nodes, Knowledge Bases, and external API integrations.',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    res.json({
      ok: true,
      geminiConfigured: Boolean(apiKey && !/^MY_|PLACEHOLDER|EXAMPLE/i.test(apiKey)),
      geminiModel: GEMINI_MODEL,
    });
  });

  app.post('/api/agent/chat', async (req, res) => {
    const startedAt = Date.now();
    try {
      const {
        message,
        history = [],
        agentType = 'support',
        systemPrompt = '',
        knowledgeContext = '',
        integrations = [],
      } = req.body ?? {};

      if (typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'Message prompt is required.' });
      }
      if (message.length > 4000) {
        return res.status(400).json({ error: 'Message exceeds 4,000 character limit.' });
      }

      const ai = getAiClient();
      const basePersona = AGENT_PERSONAS[String(agentType)] || AGENT_PERSONAS.custom;
      const customDirective =
        typeof systemPrompt === 'string' && systemPrompt.trim()
          ? `\nWorkspace Agent Instructions:\n${systemPrompt.trim().slice(0, 1800)}`
          : '';
      const kbSection =
        typeof knowledgeContext === 'string' && knowledgeContext.trim()
          ? `\nIndexed Knowledge Base Context:\n${knowledgeContext.trim().slice(0, 2500)}`
          : '';
      const integrationList = Array.isArray(integrations)
        ? integrations.filter((item): item is string => typeof item === 'string').slice(0, 10)
        : [];
      const integrationsSection =
        integrationList.length > 0
          ? `\nConnected Integrations available to this agent: ${integrationList.join(', ')}.`
          : '';

      const safeHistory = Array.isArray(history)
        ? history
            .filter(
              (m): m is ChatHistoryItem =>
                m &&
                (m.role === 'user' || m.role === 'assistant') &&
                typeof m.content === 'string' &&
                m.content.trim().length > 0
            )
            .slice(-12)
        : [];

      const historyText = safeHistory
        .map((m) => `${m.role === 'user' ? 'User' : 'Agent'}: ${m.content.slice(0, 1200)}`)
        .join('\n');

      const composedPrompt = historyText
        ? `Conversation history:\n${historyText}\n\nLatest user message:\n${message.trim()}`
        : `Latest user message:\n${message.trim()}`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: composedPrompt,
        config: {
          systemInstruction: `${basePersona}${customDirective}${kbSection}${integrationsSection}\n\nRespond concisely, accurately, and practically. Also output realistic workflowTrace steps showing which Botpress Studio node, Knowledge Base query, or connected integration fired to produce the answer, plus 2-3 helpful suggestedFollowups for the user.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Helpful, clear agent response to the user.',
              },
              workflowTrace: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 4 concise step labels executed by the Botpress autonomous workflow.',
              },
              suggestedFollowups: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 3 concise follow-up questions the user might click next.',
              },
              escalateToDesk: {
                type: Type.BOOLEAN,
                description: 'Whether this message warrants human handoff in Botpress Desk.',
              },
            },
            required: ['reply', 'workflowTrace', 'suggestedFollowups', 'escalateToDesk'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Empty response returned from Gemini API.' });
      }

      const parsed = JSON.parse(rawText) as {
        reply: string;
        workflowTrace: string[];
        suggestedFollowups: string[];
        escalateToDesk: boolean;
      };

      return res.json({
        reply: parsed.reply,
        workflowTrace: Array.isArray(parsed.workflowTrace) ? parsed.workflowTrace.slice(0, 4) : [],
        suggestedFollowups: Array.isArray(parsed.suggestedFollowups)
          ? parsed.suggestedFollowups.slice(0, 3)
          : [],
        escalateToDesk: Boolean(parsed.escalateToDesk),
        latencyMs: Date.now() - startedAt,
      });
    } catch (err: unknown) {
      const statusError = err as Error & { statusCode?: number };
      const { statusCode, message } =
        statusError.statusCode === 503
          ? { statusCode: 503, message: statusError.message }
          : getGeminiError(err);
      const detail = statusError.statusCode === 503
        ? statusError.message
        : getGeminiError(err).detail;
      console.error('Error in /api/agent/chat:', {
        statusCode,
        detail: sanitizeGeminiMessage(detail || 'Unexpected server error'),
        model: GEMINI_MODEL,
      });
      return res.status(statusCode).json({ error: message });
    }
  });

  app.post('/api/agent/workflow', async (req, res) => {
    try {
      const { goal, integrations = [] } = req.body ?? {};
      if (typeof goal !== 'string' || !goal.trim()) {
        return res.status(400).json({ error: 'Workflow goal is required.' });
      }

      const ai = getAiClient();
      const integrationList = Array.isArray(integrations)
        ? integrations.filter((item): item is string => typeof item === 'string').slice(0, 8)
        : [];

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Design a Botpress Studio autonomous agent workflow for this goal: "${goal.trim().slice(0, 600)}". Active integrations: ${
          integrationList.length ? integrationList.join(', ') : 'Webchat, Knowledge Base'
        }.`,
        config: {
          systemInstruction:
            'Generate a realistic 4-step Botpress Studio workflow blueprint with clear node titles, node types, and a system prompt tailored to this workflow.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              workflowName: { type: Type.STRING },
              systemPrompt: { type: Type.STRING },
              nodes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    kind: {
                      type: Type.STRING,
                      description: 'One of: Trigger, Autonomous Node, Knowledge Base, Integration, Desk Escalation',
                    },
                    detail: { type: Type.STRING },
                  },
                  required: ['id', 'title', 'kind', 'detail'],
                },
              },
            },
            required: ['workflowName', 'systemPrompt', 'nodes'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText);
      return res.json(parsed);
    } catch (err: unknown) {
      const statusError = err as Error & { statusCode?: number };
      const { statusCode, message } =
        statusError.statusCode === 503
          ? { statusCode: 503, message: statusError.message }
          : getGeminiError(err);
      const detail = statusError.statusCode === 503
        ? statusError.message
        : getGeminiError(err).detail;
      console.error('Error in /api/agent/workflow:', {
        statusCode,
        detail: sanitizeGeminiMessage(detail || 'Unexpected server error'),
        model: GEMINI_MODEL,
      });
      return res.status(statusCode).json({ error: message });
    }
  });

  app.post('/api/contact', (req, res) => {
    const { fullName, workEmail, company, monthlyVolume, message } = req.body ?? {};
    if (
      typeof fullName !== 'string' ||
      !fullName.trim() ||
      typeof workEmail !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim()) ||
      typeof company !== 'string' ||
      !company.trim() ||
      typeof message !== 'string' ||
      !message.trim()
    ) {
      return res.status(400).json({ error: 'Please complete all required contact fields with a valid work email.' });
    }

    const referenceId = `BP-${Date.now().toString(36).toUpperCase()}`;
    return res.json({
      success: true,
      referenceId,
      receivedAt: new Date().toISOString(),
      summary: {
        fullName: fullName.trim().slice(0, 120),
        workEmail: workEmail.trim().slice(0, 254),
        company: company.trim().slice(0, 120),
        monthlyVolume: typeof monthlyVolume === 'string' ? monthlyVolume.slice(0, 60) : 'Not specified',
      },
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Botpress server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
