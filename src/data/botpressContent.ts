export interface IntegrationItem {
  id: string;
  name: string;
  category: 'Channels' | 'CRM & Support' | 'Data & Knowledge' | 'LLMs & Models' | 'Developer & Ops';
  summary: string;
  capabilities: string[];
  setupTime: string;
  tier: 'Included' | 'Plus & Above' | 'Enterprise';
}

export const INTEGRATIONS_CATALOG: IntegrationItem[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    category: 'Channels',
    summary: 'Deploy autonomous AI agents on official WhatsApp Cloud API with rich interactive templates.',
    capabilities: ['Media & voice notes', 'Quick-reply buttons', 'Verified session handoff'],
    setupTime: '4 min',
    tier: 'Included',
  },
  {
    id: 'webchat',
    name: 'Botpress Webchat',
    category: 'Channels',
    summary: 'Embeddable, customizable chat widget with Light/Dark themes, streaming, and custom cards.',
    capabilities: ['Custom CSS tokens', 'File upload & forms', 'Proactive triggers'],
    setupTime: '1 min',
    tier: 'Included',
  },
  {
    id: 'slack',
    name: 'Slack',
    category: 'Channels',
    summary: 'Internal IT, HR, and operations assistant right inside Slack threads and direct messages.',
    capabilities: ['Slash commands', 'Thread-aware memory', 'Channel routing'],
    setupTime: '3 min',
    tier: 'Included',
  },
  {
    id: 'zendesk',
    name: 'Zendesk',
    category: 'CRM & Support',
    summary: 'Sync tickets, look up customer order state, and escalate seamlessly to human Desk queues.',
    capabilities: ['Auto-ticket creation', 'Transcript sync', 'Macro triggers'],
    setupTime: '5 min',
    tier: 'Included',
  },
  {
    id: 'hubspot',
    name: 'HubSpot CRM',
    category: 'CRM & Support',
    summary: 'Qualify inbound leads conversationally and write enriched contact deals straight to HubSpot.',
    capabilities: ['Contact upsert', 'Deal stage updates', 'Meeting links'],
    setupTime: '5 min',
    tier: 'Included',
  },
  {
    id: 'salesforce',
    name: 'Salesforce Service Cloud',
    category: 'CRM & Support',
    summary: 'Bi-directional case management, SOQL lookups, and enterprise SSO handoff.',
    capabilities: ['Case routing', 'Account lookup', 'Apex webhook sync'],
    setupTime: '10 min',
    tier: 'Enterprise',
  },
  {
    id: 'intercom',
    name: 'Intercom',
    category: 'CRM & Support',
    summary: 'Intercept Tier-1 support requests with grounded answers and hand off complex threads.',
    capabilities: ['Conversation handoff', 'Tag enrichment', 'User attribute sync'],
    setupTime: '4 min',
    tier: 'Included',
  },
  {
    id: 'shopify',
    name: 'Shopify',
    category: 'CRM & Support',
    summary: 'Check order tracking, initiate returns, and recommend products using live catalog inventory.',
    capabilities: ['Order status lookup', 'Return workflows', 'Catalog search'],
    setupTime: '4 min',
    tier: 'Included',
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'Data & Knowledge',
    summary: 'Continuously index team wikis, SOPs, and product documentation into your Knowledge Base.',
    capabilities: ['Auto-resync', 'Page hierarchy', 'Citation links'],
    setupTime: '3 min',
    tier: 'Included',
  },
  {
    id: 'google-drive',
    name: 'Google Drive & Docs',
    category: 'Data & Knowledge',
    summary: 'Index PDFs, Sheets, and Docs securely for retrieval-augmented generation.',
    capabilities: ['PDF chunking', 'Table extraction', 'Permission-aware sync'],
    setupTime: '4 min',
    tier: 'Included',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Data & Knowledge',
    summary: 'Query structured relational tables safely using parameterized agent actions.',
    capabilities: ['Read/write actions', 'Schema introspection', 'Connection pooling'],
    setupTime: '6 min',
    tier: 'Plus & Above',
  },
  {
    id: 'stripe',
    name: 'Stripe',
    category: 'Developer & Ops',
    summary: 'Check invoice status, subscription tiers, and process verified billing inquiries.',
    capabilities: ['Invoice lookup', 'Plan upgrades', 'Refund webhooks'],
    setupTime: '5 min',
    tier: 'Included',
  },
  {
    id: 'jira',
    name: 'Jira & Linear',
    category: 'Developer & Ops',
    summary: 'Create bug reports, triage engineering issues, and update ticket statuses automatically.',
    capabilities: ['Issue creation', 'Status webhooks', 'Assignee routing'],
    setupTime: '4 min',
    tier: 'Included',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    category: 'LLMs & Models',
    summary: 'Native low-latency reasoning, structured JSON output, and multimodal understanding.',
    capabilities: ['Structured outputs', 'Tool calling', 'Long context'],
    setupTime: 'Built-in',
    tier: 'Included',
  },
  {
    id: 'openai',
    name: 'OpenAI GPT',
    category: 'LLMs & Models',
    summary: 'Multi-model routing across reasoning and fast chat models with zero configuration.',
    capabilities: ['Function calling', 'Streaming', 'Fallback routing'],
    setupTime: 'Built-in',
    tier: 'Included',
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    category: 'LLMs & Models',
    summary: 'High-precision long-document synthesis and nuanced customer policy adherence.',
    capabilities: ['Prompt caching', 'Tool use', 'Safety guardrails'],
    setupTime: 'Built-in',
    tier: 'Included',
  },
  {
    id: 'twilio',
    name: 'Twilio SMS & Voice',
    category: 'Channels',
    summary: 'Handle transactional SMS alerts and two-way conversational support on phone numbers.',
    capabilities: ['SMS webhooks', 'Delivery receipts', 'Number routing'],
    setupTime: '5 min',
    tier: 'Plus & Above',
  },
  {
    id: 'teams',
    name: 'Microsoft Teams',
    category: 'Channels',
    summary: 'Enterprise internal helpdesk bot for employee onboarding, IT tickets, and policy Q&A.',
    capabilities: ['Adaptive cards', 'Azure AD identity', 'Channel alerts'],
    setupTime: '8 min',
    tier: 'Plus & Above',
  },
];

export interface PricingTier {
  id: 'free' | 'plus' | 'team' | 'enterprise';
  name: string;
  audience: string;
  monthlyPrice: number | null;
  annualPrice: number | null;
  conversationsIncluded: string;
  overageRate: string;
  ctaLabel: string;
  highlighted?: boolean;
  highlights: string[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'free',
    name: 'Free',
    audience: 'For prototyping and testing agents',
    monthlyPrice: 0,
    annualPrice: 0,
    conversationsIncluded: '100 conversations / mo',
    overageRate: 'Hard cap (no overages)',
    ctaLabel: 'Start for free',
    highlights: [
      '100 monthly conversations with bundled AI spend',
      '1 workspace seat & up to 2 AI agents',
      'Visual Studio & Autonomous Nodes',
      'Webchat, WhatsApp & Slack channels',
      '100 MB Knowledge Base vector storage',
    ],
  },
  {
    id: 'plus',
    name: 'Plus',
    audience: 'For growing teams launching in production',
    monthlyPrice: 179,
    annualPrice: 150,
    conversationsIncluded: '250 conversations / mo',
    overageRate: '$65 per +100 conversations ($0.65/conv)',
    ctaLabel: 'Get started with Plus',
    highlights: [
      '250 monthly conversations with bundled AI spend',
      '3 workspace seats & unlimited AI agents',
      'White-label Botpress Webchat (no branding)',
      'Botpress Desk AI-native human handoff',
      '2 GB Knowledge Base storage & live web sync',
    ],
  },
  {
    id: 'team',
    name: 'Team',
    audience: 'For scaling customer support & operations',
    monthlyPrice: 895,
    annualPrice: 750,
    conversationsIncluded: '1,500 conversations / mo',
    overageRate: '$50 per +100 conversations ($0.50/conv)',
    ctaLabel: 'Start Team plan',
    highlighted: true,
    highlights: [
      '1,500 monthly conversations with bundled AI spend',
      'Unlimited workspace seats (zero per-seat fees)',
      'Multi-agent routing & Desk SLA queues',
      '10 GB Knowledge Base storage & tables',
      'Role-based access control & audit logs',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    audience: 'For global deployments with strict governance',
    monthlyPrice: null,
    annualPrice: null,
    conversationsIncluded: 'Custom volume SLA',
    overageRate: 'Volume-discounted annual commit',
    ctaLabel: 'Contact sales',
    highlights: [
      'Dedicated multi-region cloud & 99.95% uptime SLA',
      'SOC 2 Type II, GDPR, HIPAA & SAML SSO',
      'Built For You dedicated AI engineering team',
      'Custom LLM VPC endpoints & zero-data-retention',
      '24/7 priority Slack & solutions architect',
    ],
  },
];

export const PRICING_COMPARISON_ROWS = [
  { feature: 'Included monthly conversations', free: '100', plus: '250', team: '1,500', enterprise: 'Custom' },
  { feature: 'Bundled LLM & AI spend', free: 'Included', plus: 'Included', team: 'Included', enterprise: 'Custom / BYO Key' },
  { feature: 'Additional conversation packs', free: 'Not available', plus: '$65 / 100', team: '$50 / 100', enterprise: 'Volume rate' },
  { feature: 'Workspace seats', free: '1 seat', plus: '3 seats', team: 'Unlimited', enterprise: 'Unlimited' },
  { feature: 'AI Agents per workspace', free: '2 agents', plus: 'Unlimited', team: 'Unlimited', enterprise: 'Unlimited' },
  { feature: 'Botpress Desk (Human Handoff)', free: 'Basic queue', plus: 'Full Desk', team: 'Multi-team SLA', enterprise: 'Custom routing' },
  { feature: 'White-label Webchat', free: 'No', plus: 'Yes', team: 'Yes', enterprise: 'Yes' },
  { feature: 'Knowledge Base capacity', free: '100 MB', plus: '2 GB', team: '10 GB', enterprise: 'Unlimited' },
  { feature: 'SOC 2 Type II & SAML SSO', free: 'No', plus: 'No', team: 'RBAC', enterprise: 'Full SAML + HIPAA' },
];

export interface ResourceItem {
  id: string;
  category: 'Guides' | 'Case Studies' | 'Engineering' | 'Academy';
  title: string;
  date: string;
  readTime: string;
  summary: string;
  body: string[];
  metric?: string;
}

export const RESOURCES_LIBRARY: ResourceItem[] = [
  {
    id: 'autonomous-nodes-architecture',
    category: 'Engineering',
    title: 'Inside Autonomous Nodes: Combining Determinism with LLM Reasoning',
    date: 'Nov 2026',
    readTime: '6 min read',
    summary: 'How Botpress pairs strict workflow guardrails with autonomous tool selection so production agents never drift off-policy.',
    metric: '94.2% Tool Precision',
    body: [
      'Purely prompt-driven agents struggle in regulated enterprise workflows because small variations in phrasing can trigger unexpected tool sequences. Conversely, rigid state machines break when users ask multi-part questions out of order.',
      'Botpress solves this by encapsulating LLM reasoning inside bounded Autonomous Nodes. Each node receives typed state variables, scoped Knowledge Base slices, and explicit exit conditions verified before transitioning.',
      'In production benchmarks across 40M+ monthly conversations, hybrid visual-autonomous workflows cut hallucinated tool invocations by 81% while preserving natural conversational flow.',
    ],
  },
  {
    id: 'fintech-support-deflection',
    category: 'Case Studies',
    title: 'How Northstar Pay Deflected 74% of Tier-1 Tickets in 28 Days',
    date: 'Oct 2026',
    readTime: '5 min read',
    summary: 'Replacing legacy keyword trees with Botpress Studio, Stripe billing tools, and seamless Botpress Desk escalations.',
    metric: '74% Ticket Deflection',
    body: [
      'Northstar Pay processed over 18,000 weekly support conversations across Webchat and WhatsApp, with average first-response times exceeding 4 hours during billing cycles.',
      'Using Botpress Studio and native Stripe + Zendesk integrations, their two-person CX engineering team shipped an authenticated billing agent in under three weeks.',
      'Verified users now resolve invoice downloads, card updates, and dispute status lookups autonomously, while high-risk escalations land directly in Botpress Desk with full structured summaries.',
    ],
  },
  {
    id: 'rag-knowledge-bases',
    category: 'Guides',
    title: 'Designing Zero-Hallucination Knowledge Bases for Enterprise Agents',
    date: 'Oct 2026',
    readTime: '7 min read',
    summary: 'Chunking strategies, structured Botpress Tables, and citation confidence thresholds for accurate customer answers.',
    metric: '99.1% Grounded Accuracy',
    body: [
      'Uploading raw 200-page PDFs without structural segmentation is the fastest way to degrade retrieval quality. Effective enterprise Knowledge Bases separate narrative policy docs from structured tabular records.',
      'In Botpress, store pricing matrices, SKU inventories, and SLA tiers in Botpress Tables for deterministic lookups, while indexing help center articles and onboarding guides into semantic vector collections.',
      'Always enforce citation checks and a fallback transition to Desk when retrieval confidence falls below your threshold.',
    ],
  },
  {
    id: 'desk-human-handoff',
    category: 'Academy',
    title: 'Building Human-in-the-Loop Workflows with Botpress Desk',
    date: 'Sep 2026',
    readTime: '4 min read',
    summary: 'Step-by-step tutorial on configuring escalation triggers, AI-drafted agent replies, and bi-directional transcript sync.',
    metric: '3.2x Faster Resolution',
    body: [
      'Great AI support knows exactly when to involve a specialist. With Botpress Desk, escalation is a native workflow action—not a dead-end contact form.',
      'Configure sentiment triggers, VIP account rules, or explicit user requests to route conversations to specialized queues. Human agents see the full AI reasoning trace, customer profile, and an AI-drafted reply ready for one-click approval.',
    ],
  },
];

export const TRUSTED_ENTERPRISES = [
  'Waabi',
  'KIA Motors',
  'Windstream',
  'Electronic Arts',
  'Save the Children',
  'Ruby Tuesday',
];
