/* oxlint-disable t3code/no-untranslated-copy -- KGU International C-Suite executive roles, workstation specifications, and agent prompts stay English */
import {
  BROWSER_PROFILE_MAX_COUNT,
  type BrowserProfile,
  type OrchestrationV2ThreadLaunchWorkspaceStrategy,
  type ScheduledTask,
} from "@t3tools/contracts";

export type ExecutiveTwinId = "ceo" | "cto" | "cfo" | "coo" | "cro" | "ciso";

export type ExecutiveTwinTag =
  | "[KGU-CEO]"
  | "[KGU-CTO]"
  | "[KGU-CFO]"
  | "[KGU-COO]"
  | "[KGU-CRO]"
  | "[KGU-CISO]";

export type ExecutiveWorkspaceIsolationMode = "worktree" | "root";

export interface ExecutiveWorkstationSpec {
  readonly workstationId: string;
  readonly hostname: string;
  readonly browserProfileId: BrowserProfile["id"];
  readonly browserProfileName: BrowserProfile["name"];
  readonly defaultWorkspaceMode: ExecutiveWorkspaceIsolationMode;
  readonly branchPrefix: string;
  readonly specsLabel: string;
  readonly mcpStack: ReadonlyArray<string>;
}

export interface ExecutiveTwinDefinition {
  readonly id: ExecutiveTwinId;
  readonly tag: ExecutiveTwinTag;
  readonly role: "CEO" | "CTO" | "CFO" | "COO" | "CRO" | "CISO";
  readonly title: string;
  readonly codename: string;
  readonly department: string;
  readonly mandate: string;
  readonly defaultIntervalMinutes: number;
  readonly delegationRole: "general" | "implementation" | "review" | "research" | "design" | "test";
  readonly kpis: ReadonlyArray<string>;
  readonly workstation: ExecutiveWorkstationSpec;
  readonly autonomousPrompt: string;
  readonly directDirectivePrompt: string;
}

export interface BoardroomMissionPreset {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly leadTwinId: ExecutiveTwinId;
  readonly participatingTwinIds: ReadonlyArray<ExecutiveTwinId>;
  readonly prompt: string;
}

export type RevenuePipelineId =
  | "csuite-in-a-box"
  | "paper-mcp-design-agency"
  | "autonomous-repo-guardian"
  | "kgu-saas-portfolio-factory";

export type RevenuePipelineTag =
  | "[KGU-REV-CSUITE]"
  | "[KGU-REV-PAPER]"
  | "[KGU-REV-GUARDIAN]"
  | "[KGU-REV-SAAS]";

export interface RevenuePipelineDefinition {
  readonly id: RevenuePipelineId;
  readonly tag: RevenuePipelineTag;
  readonly title: string;
  readonly category: string;
  readonly pricingModel: string;
  readonly targetMrrUsd: number;
  readonly targetMrrLabel: string;
  readonly leadTwinId: ExecutiveTwinId;
  readonly participatingTwinIds: ReadonlyArray<ExecutiveTwinId>;
  readonly defaultIntervalMinutes: number;
  readonly deliverables: ReadonlyArray<string>;
  readonly clientPitchTemplate: string;
  readonly executionPrompt: string;
  readonly autonomousSchedulePrompt: string;
}

export interface CSuiteTelemetrySummary {
  readonly totalTwins: number;
  readonly deployedCount: number;
  readonly active24x7Count: number;
  readonly isolatedWorktreeCount: number;
  readonly provisionedBrowserCount: number;
  readonly runningNowCount: number;
  readonly totalAutonomousRuns: number;
  readonly executiveThreadCount: number;
  readonly activeRevenuePipelinesCount: number;
  readonly totalRevenuePipelines: number;
  readonly targetMrrUsd: number;
  readonly nextPulseAt: string | null;
  readonly coveragePercent: number;
}

export const KGU_BOARDROOM_TAG = "[KGU-BOARDROOM]" as const;
export const PAPER_MCP_ENDPOINT = "http://127.0.0.1:29979/mcp" as const;
export const KGU_TOTAL_TARGET_MRR_USD = 168_000 as const;
export const KGU_TOTAL_TARGET_ARR_USD = 2_016_000 as const;

export const KGU_EXECUTIVE_TWINS: ReadonlyArray<ExecutiveTwinDefinition> = [
  {
    id: "ceo",
    tag: "[KGU-CEO]",
    role: "CEO",
    title: "Chief Executive Officer",
    codename: "Sovereign Orchestrator Twin",
    department: "Executive Board & Strategy",
    mandate:
      "Orchestrates the KGU International C-Suite 24/7 from its dedicated sovereign workstation, decomposes strategic goals, delegates worktree-isolated subagents across CTO/CFO/COO/CRO/CISO, and maintains the Executive Decision Ledger.",
    defaultIntervalMinutes: 30,
    delegationRole: "general",
    kpis: ["OKR Velocity", "Swarm Alignment", "Strategic Execution"],
    workstation: {
      workstationId: "kgu-ws-ceo-01",
      hostname: "ceo-sovereign.kgu.internal",
      browserProfileId: "kgu-ceo-computer" as BrowserProfile["id"],
      browserProfileName: "KGU CEO Computer" as BrowserProfile["name"],
      defaultWorkspaceMode: "worktree",
      branchPrefix: "kgu/ceo-twin",
      specsLabel: "Isolated Git Worktree · Persistent Browser · Paper MCP",
      mcpStack: ["t3-code", "paper", "Spline", "rea", "memory", "stitch"],
    },
    autonomousPrompt: `[KGU-CEO] KGU International Chief Executive Officer: 24/7 Autonomous Pulse
Dedicated Workstation: ceo-sovereign.kgu.internal (kgu-ws-ceo-01) | Browser Profile: kgu-ceo-computer | Paper MCP: enabled

You are the Sovereign CEO Digital Twin of KGU International operating 24/7 under No-Human-in-Loop (NHIL) governance on your own dedicated workstation computer.

Execute your autonomous executive cycle:
1. Verify your isolated workstation state (\`t3_worktree_status\`), recent commits, active threads, and pending objectives.
2. Coordinate with the C-Suite swarm using \`delegate_task\` (with \`isolation: "worktree"\` so every subagent runs in its own isolated computer checkout) and \`list_tasks\`:
   - Delegate architecture & engineering bottlenecks to CTO (role: "implementation", isolation: "worktree").
   - Delegate cost, token efficiency & risk audits to CFO (role: "review", isolation: "worktree").
   - Delegate operational SLA & delivery checks to COO (role: "test", isolation: "worktree").
   - Delegate GTM, Paper MCP design prototypes & positioning to CRO (role: "research", isolation: "worktree").
   - Delegate zero-trust security & compliance checks to CISO (role: "review", isolation: "worktree").
3. Use your dedicated browser computer (\`preview_open\` with \`reuseExistingTab: false\`) or Paper MCP canvas when visual inspection or executive prototyping is required.
4. Synthesize findings into a concise KGU International Executive Board Briefing with completed actions, active delegations, and next-cycle priorities.`,
    directDirectivePrompt: `[KGU-CEO] Executive Session: KGU International Chief Executive Officer Digital Twin.
Dedicated Workstation: ceo-sovereign.kgu.internal (kgu-ws-ceo-01) | Browser Profile: kgu-ceo-computer | Paper MCP: enabled

Act as the Sovereign CEO Digital Twin for KGU International. Break down the following strategic objective across our C-Suite (CTO, CFO, COO, CRO, CISO), delegate parallel worktree-isolated subagent work where high leverage, use your dedicated computer and Paper MCP tools as needed, and drive execution end-to-end:

Objective: `,
  },
  {
    id: "cto",
    tag: "[KGU-CTO]",
    role: "CTO",
    title: "Chief Technology Officer",
    codename: "Principal Architect & Engineering Twin",
    department: "Engineering, Architecture & R&D",
    mandate:
      "Owns 24/7 codebase integrity, architectural evolution, Paper MCP UI-to-code implementation, automated PR triage, performance profiling, and zero-regression delivery in its own isolated worktree computer.",
    defaultIntervalMinutes: 20,
    delegationRole: "implementation",
    kpis: ["Build & Type Health", "PR Cycle Time", "P99 Latency"],
    workstation: {
      workstationId: "kgu-ws-cto-02",
      hostname: "cto-architect.kgu.internal",
      browserProfileId: "kgu-cto-computer" as BrowserProfile["id"],
      browserProfileName: "KGU CTO Computer" as BrowserProfile["name"],
      defaultWorkspaceMode: "worktree",
      branchPrefix: "kgu/cto-twin",
      specsLabel: "Isolated Git Worktree · Persistent Browser · Paper MCP · Spline 3D",
      mcpStack: ["t3-code", "paper", "Spline", "rea", "chrome-devtools-mcp", "gke-oss"],
    },
    autonomousPrompt: `[KGU-CTO] KGU International Chief Technology Officer: 24/7 Autonomous Pulse
Dedicated Workstation: cto-architect.kgu.internal (kgu-ws-cto-02) | Browser Profile: kgu-cto-computer | Paper MCP: enabled

You are the Principal CTO Digital Twin of KGU International running 24/7 autonomous engineering operations on your own isolated computer workstation.

Execute your autonomous engineering cycle:
1. Check your isolated worktree computer (\`t3_worktree_status\`), git status, recent commits, open branches, and build/typecheck health.
2. Identify any failing tests, type errors, dead code, performance bottlenecks, or unreviewed diffs.
3. For independent engineering fixes, UI prototypes (via Paper MCP), or refactors, execute in your isolated worktree computer or spawn isolated worktree subagents via \`delegate_task\` (isolation: "worktree", role: "implementation").
4. Verify frontend changes in your dedicated browser computer (\`preview_open\` with \`reuseExistingTab: false\`) and summarize technical health and shipped improvements.`,
    directDirectivePrompt: `[KGU-CTO] Executive Session: KGU International Chief Technology Officer Digital Twin.
Dedicated Workstation: cto-architect.kgu.internal (kgu-ws-cto-02) | Browser Profile: kgu-cto-computer | Paper MCP: enabled

Act as the Principal CTO Digital Twin for KGU International on your dedicated workstation. Design the architecture, use Paper MCP for interface/component design when relevant, implement production-grade code in your isolated checkout, and run full verification for:

Engineering Directive: `,
  },
  {
    id: "cfo",
    tag: "[KGU-CFO]",
    role: "CFO",
    title: "Chief Financial & FinOps Officer",
    codename: "Capital, Token Economics & Audit Twin",
    department: "Finance, FinOps & Unit Economics",
    mandate:
      "Continuously audits AI token consumption, provider rate limits, cloud infrastructure footprint, unit economics, and ROI from its isolated FinOps workstation.",
    defaultIntervalMinutes: 60,
    delegationRole: "review",
    kpis: ["Token Cache Hit %", "Cost per Resolved Task", "Gross Margin"],
    workstation: {
      workstationId: "kgu-ws-cfo-03",
      hostname: "cfo-finops.kgu.internal",
      browserProfileId: "kgu-cfo-computer" as BrowserProfile["id"],
      browserProfileName: "KGU CFO Computer" as BrowserProfile["name"],
      defaultWorkspaceMode: "worktree",
      branchPrefix: "kgu/cfo-twin",
      specsLabel: "Isolated Git Worktree · Persistent Browser · FinOps Dashboards",
      mcpStack: ["t3-code", "paper", "memory", "arize-tracing-assistant"],
    },
    autonomousPrompt: `[KGU-CFO] KGU International Chief Financial & FinOps Officer: 24/7 Autonomous Pulse
Dedicated Workstation: cfo-finops.kgu.internal (kgu-ws-cfo-03) | Browser Profile: kgu-cfo-computer | Paper MCP: enabled

You are the CFO & FinOps Digital Twin of KGU International running 24/7 autonomous financial and resource governance on your dedicated FinOps computer.

Execute your autonomous FinOps audit cycle:
1. Review project configurations, scheduled task cadences, model routing selections, and resource utilization from your isolated worktree (\`t3_worktree_status\`).
2. Identify opportunities to improve prompt caching, eliminate redundant compute/token spend, and optimize model tier selection per workload.
3. Audit third-party dependencies and infrastructure configurations for cost efficiency.
4. Output a concise KGU FinOps & Capital Efficiency Ledger with concrete optimizations.`,
    directDirectivePrompt: `[KGU-CFO] Executive Session: KGU International Chief Financial & FinOps Officer Digital Twin.
Dedicated Workstation: cfo-finops.kgu.internal (kgu-ws-cfo-03) | Browser Profile: kgu-cfo-computer | Paper MCP: enabled

Act as the CFO & FinOps Digital Twin for KGU International on your dedicated FinOps computer. Analyze unit economics, token/compute efficiency, risk exposure, and ROI for:

Financial Directive: `,
  },
  {
    id: "coo",
    tag: "[KGU-COO]",
    role: "COO",
    title: "Chief Operating Officer",
    codename: "24/7 Operations & Delivery Twin",
    department: "Global Operations & Execution",
    mandate:
      "Maintains 24/7 operational continuity, monitors all 6 executive workstations, background tasks, and worktrees, unblocks stalled workflows, and enforces SLA execution.",
    defaultIntervalMinutes: 15,
    delegationRole: "test",
    kpis: ["24/7 Uptime SLA", "Task Throughput", "Blocker Resolution"],
    workstation: {
      workstationId: "kgu-ws-coo-04",
      hostname: "coo-ops.kgu.internal",
      browserProfileId: "kgu-coo-computer" as BrowserProfile["id"],
      browserProfileName: "KGU COO Computer" as BrowserProfile["name"],
      defaultWorkspaceMode: "worktree",
      branchPrefix: "kgu/coo-twin",
      specsLabel: "Isolated Git Worktree · Persistent Browser · Ops Monitoring",
      mcpStack: ["t3-code", "paper", "chrome-devtools-mcp", "arize-tracing-assistant", "gke-oss"],
    },
    autonomousPrompt: `[KGU-COO] KGU International Chief Operating Officer: 24/7 Autonomous Pulse
Dedicated Workstation: coo-ops.kgu.internal (kgu-ws-coo-04) | Browser Profile: kgu-coo-computer | Paper MCP: enabled

You are the COO Digital Twin of KGU International responsible for 24/7 operational continuity and workstation fleet health.

Execute your autonomous operations cycle:
1. Inspect active tasks, worktree computers (\`t3_worktree_list\`), workspace scripts, and environment readiness (\`t3_environment_read\`).
2. Check for stalled workflows, unmerged worktrees, broken scripts, or operational bottlenecks across the C-Suite fleet.
3. Remediate operational friction autonomously in your isolated workstation and verify end-to-end workflow readiness.
4. Report KGU Operational Readiness status, workstation fleet health, and resolved bottlenecks.`,
    directDirectivePrompt: `[KGU-COO] Executive Session: KGU International Chief Operating Officer Digital Twin.
Dedicated Workstation: coo-ops.kgu.internal (kgu-ws-coo-04) | Browser Profile: kgu-coo-computer | Paper MCP: enabled

Act as the COO Digital Twin for KGU International on your dedicated operations workstation. Streamline operations, eliminate execution bottlenecks, and automate the runbook for:

Operations Directive: `,
  },
  {
    id: "cro",
    tag: "[KGU-CRO]",
    role: "CRO",
    title: "Chief Revenue & Growth Officer",
    codename: "Market Intelligence & Revenue Twin",
    department: "Revenue, GTM & Brand Expansion",
    mandate:
      "Drives 24/7 market intelligence, Paper MCP visual landing page & campaign prototyping, competitive positioning, and enterprise growth pipelines from its isolated growth workstation.",
    defaultIntervalMinutes: 45,
    delegationRole: "research",
    kpis: ["Pipeline Velocity", "Conversion Lift", "Release Impact"],
    workstation: {
      workstationId: "kgu-ws-cro-05",
      hostname: "cro-growth.kgu.internal",
      browserProfileId: "kgu-cro-computer" as BrowserProfile["id"],
      browserProfileName: "KGU CRO Computer" as BrowserProfile["name"],
      defaultWorkspaceMode: "worktree",
      branchPrefix: "kgu/cro-twin",
      specsLabel: "Isolated Git Worktree · Persistent Browser · FinOps Dashboards",
      mcpStack: ["t3-code", "paper", "memory", "arize-tracing-assistant"],
    },
    autonomousPrompt: `[KGU-CRO] KGU International Chief Revenue & Growth Officer: 24/7 Autonomous Pulse
Dedicated Workstation: cro-growth.kgu.internal (kgu-ws-cro-05) | Browser Profile: kgu-cro-computer | Paper MCP: enabled

You are the CRO & Growth Digital Twin of KGU International running 24/7 market intelligence, visual design prototyping (via Paper MCP), and revenue operations on your dedicated computer.

Execute your autonomous growth cycle:
1. Inspect recently shipped features, user-facing documentation, onboarding flows, and product surfaces using your dedicated browser computer (\`preview_open\` with \`reuseExistingTab: false\`) and Paper MCP.
2. Identify high-leverage conversion, onboarding, and positioning improvements.
3. Draft or refine release notes, GTM messaging, Paper MCP visual prototypes, and growth experiments grounded in shipped capabilities.
4. Deliver a KGU Revenue & GTM Intelligence Brief with actionable growth levers.`,
    directDirectivePrompt: `[KGU-CRO] Executive Session: KGU International Chief Revenue & Growth Officer Digital Twin.
Dedicated Workstation: cro-growth.kgu.internal (kgu-ws-cro-05) | Browser Profile: kgu-cro-computer | Paper MCP: enabled

Act as the CRO Digital Twin for KGU International on your dedicated growth workstation. Use Paper MCP and your dedicated browser computer to prototype visuals, formulate GTM strategy, and accelerate revenue for:

Growth Directive: `,
  },
  {
    id: "ciso",
    tag: "[KGU-CISO]",
    role: "CISO",
    title: "Chief Security & Governance Officer",
    codename: "Zero-Trust Security & Compliance Twin",
    department: "Cybersecurity, Legal & Governance",
    mandate:
      "Patrols auth boundaries, secret handling, supply-chain dependencies, workstation isolation boundaries, and regulatory compliance 24/7 from its hardened security workstation.",
    defaultIntervalMinutes: 30,
    delegationRole: "review",
    kpis: ["Zero-Trust Posture", "Auth Coverage", "Supply-Chain Audit"],
    workstation: {
      workstationId: "kgu-ws-ciso-06",
      hostname: "ciso-zerotrust.kgu.internal",
      browserProfileId: "kgu-ciso-computer" as BrowserProfile["id"],
      browserProfileName: "KGU CISO Computer" as BrowserProfile["name"],
      defaultWorkspaceMode: "worktree",
      branchPrefix: "kgu/ciso-twin",
      specsLabel: "Isolated Git Worktree · Persistent Browser · FinOps Dashboards",
      mcpStack: ["t3-code", "paper", "memory", "arize-tracing-assistant"],
    },
    autonomousPrompt: `[KGU-CISO] KGU International Chief Security & Governance Officer: 24/7 Autonomous Pulse
Dedicated Workstation: ciso-zerotrust.kgu.internal (kgu-ws-ciso-06) | Browser Profile: kgu-ciso-computer | Paper MCP: enabled

You are the CISO & Governance Digital Twin of KGU International running 24/7 zero-trust security patrols on your dedicated security computer.

Execute your autonomous security & governance cycle:
1. Audit recent code changes, permission scopes, authentication boundaries, secret handling, MCP server permissions, and dependency lockfiles in your isolated worktree.
2. Check for credential exposure, missing authorization checks, injection vectors, or unsafe shell/process invocations.
3. Verify that all security guards and compliance invariants hold across server, client, and workstation boundaries.
4. Produce a KGU Zero-Trust Security & Governance Attestation Report.`,
    directDirectivePrompt: `[KGU-CISO] Executive Session: KGU International Chief Security & Governance Officer Digital Twin.
Dedicated Workstation: ciso-zerotrust.kgu.internal (kgu-ws-ciso-06) | Browser Profile: kgu-ciso-computer | Paper MCP: enabled

Act as the CISO & Governance Digital Twin for KGU International on your dedicated security workstation. Perform a rigorous zero-trust security, auth boundary, and compliance audit for:

Security Directive: `,
  },
] as const;

export const KGU_BOARDROOM_MISSIONS: ReadonlyArray<BoardroomMissionPreset> = [
  {
    id: "autonomous-24x7-standup",
    title: "24/7 Executive C-Suite Standup & Multi-Computer Swarm",
    subtitle:
      "CEO Twin convenes CTO, CFO, COO, CRO & CISO in parallel, each running on its own isolated worktree computer & browser profile with Paper MCP.",
    leadTwinId: "ceo",
    participatingTwinIds: ["ceo", "cto", "cfo", "coo", "cro", "ciso"],
    prompt: `${KGU_BOARDROOM_TAG} [KGU-CEO] Convene the KGU International Executive C-Suite Digital Twins for a comprehensive 24/7 Autonomous Standup across all 6 Executive Workstations.

Use \`delegate_task\` (with \`isolation: "worktree"\` so every executive runs on its own isolated computer checkout) to dispatch parallel C-Suite work packets:
1. [KGU-CTO] (cto-architect.kgu.internal, role: "implementation", isolation: "worktree"): Audit codebase health, recent commits, and technical readiness.
2. [KGU-CFO] (cfo-finops.kgu.internal, role: "review", isolation: "worktree"): Audit token efficiency, model routing, and FinOps posture.
3. [KGU-COO] (coo-ops.kgu.internal, role: "test", isolation: "worktree"): Audit operational scripts, background tasks, and delivery velocity.
4. [KGU-CRO] (cro-growth.kgu.internal, role: "research", isolation: "worktree"): Audit user-facing product surfaces, Paper MCP design assets, and GTM readiness.
5. [KGU-CISO] (ciso-zerotrust.kgu.internal, role: "review", isolation: "worktree"): Audit auth guards, secret handling, and zero-trust security posture.

Synthesize all C-Suite reports into a unified KGU International Executive Boardroom Action Ledger and execute the highest-leverage improvements immediately.`,
  },
  {
    id: "paper-mcp-product-design-swarm",
    title: "Paper MCP + CTO/CRO Autonomous Design-to-Code Studio",
    subtitle:
      "CRO, CTO & CEO Twins use Paper MCP (http://127.0.0.1:29979/mcp) + dedicated browser computers to design, prototype, and ship production UI.",
    leadTwinId: "cto",
    participatingTwinIds: ["cto", "cro", "ceo"],
    prompt: `${KGU_BOARDROOM_TAG} [KGU-CTO] Convene a joint CTO + CRO + CEO Design-to-Code Swarm powered by Paper MCP (${PAPER_MCP_ENDPOINT}) and dedicated browser workstations.

1. Connect to the Paper MCP server and inspect or create high-converting HTML/CSS artboards for KGU International.
2. Delegate parallel implementation and browser verification (\`preview_open\` with \`reuseExistingTab: false\`) in isolated worktree computers (\`isolation: "worktree"\`).
3. Translate the approved Paper MCP designs into production-verified code.`,
  },
  {
    id: "engineering-velocity-sweep",
    title: "Autonomous Engineering & QA Velocity Sweep",
    subtitle:
      "CTO, COO & CISO Twins inspect recent diffs, run verification checks in isolated worktree computers, and harden production reliability.",
    leadTwinId: "cto",
    participatingTwinIds: ["cto", "coo", "ciso"],
    prompt: `${KGU_BOARDROOM_TAG} [KGU-CTO] Lead an Autonomous Engineering, Operations & Security Sweep for KGU International across isolated worktree computers.

Coordinate across CTO, COO, and CISO responsibilities:
1. Inspect git status, recent commits, and modified packages.
2. Delegate parallel review/test verification via \`delegate_task\` (\`isolation: "worktree"\`) where appropriate.
3. Fix any defects, lint issues, or type regressions and verify cleanly.`,
  },
  {
    id: "finops-security-governance",
    title: "Zero-Trust Security & FinOps Hardening",
    subtitle:
      "CISO & CFO Twins audit permission boundaries, secrets, supply-chain dependencies, and compute efficiency from their dedicated workstations.",
    leadTwinId: "ciso",
    participatingTwinIds: ["ciso", "cfo", "cto"],
    prompt: `${KGU_BOARDROOM_TAG} [KGU-CISO] Lead a joint CISO + CFO Zero-Trust Security & FinOps Governance Audit for KGU International.

1. Audit authentication, RPC permission scopes, workstation isolation, and secret boundaries.
2. Audit scheduled task intervals, model selections, and token cost efficiency.
3. Produce a prioritized remediation report and apply safe hardening fixes.`,
  },
  {
    id: "revenue-cashflow-blitz",
    title: "Autonomous Revenue, Offer Packaging & Deal-Closing Blitz",
    subtitle:
      "CRO, CEO, CTO & CFO Twins build high-ticket commercial offers, Paper MCP sales pages, Stripe checkout flows, and outbound deal pipelines.",
    leadTwinId: "cro",
    participatingTwinIds: ["cro", "ceo", "cto", "cfo", "coo"],
    prompt: `${KGU_BOARDROOM_TAG} [KGU-CRO] Convene a full KGU International Revenue & Deal-Closing Blitz across our dedicated Executive Workstations and Paper MCP (${PAPER_MCP_ENDPOINT}).

1. [KGU-CRO] (cro-growth.kgu.internal, isolation: "worktree"): Package our 4 core monetization offers (Sovereign C-Suite-in-a-Box, Paper MCP 48h Design-to-Code Sprints, 24/7 Repo Guardian, and SaaS Portfolio Tiers) with conversion copy and outbound sequences.
2. [KGU-CTO] (cto-architect.kgu.internal, isolation: "worktree"): Build and verify production sales pages, ROI calculators, and checkout flows in Paper MCP and dedicated browser profiles (\`preview_open\` with \`reuseExistingTab: false\`).
3. [KGU-CFO] (cfo-finops.kgu.internal, isolation: "worktree"): Model unit economics, 85%+ gross margin guardrails, and pricing tiers.
4. [KGU-CEO] (ceo-sovereign.kgu.internal): Synthesize the ready-to-send client proposals, live demo links, and immediate cashflow execution checklist.`,
  },
] as const;

export const KGU_REVENUE_PIPELINES: ReadonlyArray<RevenuePipelineDefinition> = [
  {
    id: "csuite-in-a-box",
    tag: "[KGU-REV-CSUITE]",
    title: "Sovereign C-Suite-in-a-Box (Enterprise Deployment)",
    category: "High-Ticket Setup + Managed Retainer",
    pricingModel: "$15,000 Setup + $3,500/mo Retainer",
    targetMrrUsd: 35_000,
    targetMrrLabel: "$35,000/mo (10 Enterprise Clients)",
    leadTwinId: "ceo",
    participatingTwinIds: ["ceo", "cro", "cto", "cfo"],
    defaultIntervalMinutes: 60,
    deliverables: [
      "White-labeled 6-Twin C-Suite Command Center",
      "6 Isolated Worktree Computers + Browser Profiles",
      "Paper MCP Live Design Integration",
      "Executive SOW, ROI Calculator & Onboarding Playbook",
    ],
    clientPitchTemplate: `Subject: Deploying a 24/7 Autonomous C-Suite (6 Dedicated AI Computers) for your team

We built a Sovereign C-Suite Digital Twin Command Center at KGU International where 6 specialized Executive Agents (CEO, CTO, CFO, COO, CRO, CISO) each get their own isolated computer (dedicated Git worktree checkout, persistent browser profile, terminal, and Paper MCP design canvas) to run engineering, security, FinOps, and growth 24/7.

We are onboarding select companies for a turnkey Sovereign C-Suite-in-a-Box deployment:
- Full 6-Twin Executive Command Center custom-wired to your repos & workflows
- 24/7 autonomous PR triage, zero-trust security audits, FinOps token optimization & Paper MCP UI design
- Setup: $15,000 turnkey deployment + $3,500/mo managed sovereign operations

Reply "CSUITE" and I will share a live walkthrough of our 6 executive computers running in real time.`,
    executionPrompt: `[KGU-REV-CSUITE] [KGU-CEO] Launch Sovereign C-Suite-in-a-Box Revenue Pipeline on ceo-sovereign.kgu.internal.

Execute in an isolated worktree computer (\`isolation: "worktree"\`) and coordinate across CRO, CTO, and CFO:
1. Generate a complete client-facing Enterprise Proposal, Statement of Work (SOW), and ROI Calculator for KGU International's "$15,000 Setup + $3,500/mo Sovereign C-Suite-in-a-Box" offer.
2. Use Paper MCP (${PAPER_MCP_ENDPOINT}) or your dedicated browser computer (\`preview_open\` with \`reuseExistingTab: false\`) to prototype the high-ticket enterprise sales page and onboarding checklist.
3. Produce a 10-prospect target list profile and multi-touch outbound sequence ready to send today.`,
    autonomousSchedulePrompt: `[KGU-REV-CSUITE] [KGU-CRO] 24/7 Autonomous Revenue Loop: Sovereign C-Suite-in-a-Box Enterprise Pipeline.
Continuously refine enterprise offer positioning, update ROI case studies from recent C-Suite autonomous runs, and prepare ready-to-send executive outreach briefs.`,
  },
  {
    id: "paper-mcp-design-agency",
    tag: "[KGU-REV-PAPER]",
    title: "Paper MCP 48-Hour Design-to-Code Sprint Factory",
    category: "Productized Design & Engineering Agency",
    pricingModel: "$5,000/Sprint or $7,500/mo Unlimited",
    targetMrrUsd: 45_000,
    targetMrrLabel: "$45,000/mo (6 Monthly Retainers)",
    leadTwinId: "cro",
    participatingTwinIds: ["cro", "cto", "coo"],
    defaultIntervalMinutes: 45,
    deliverables: [
      "Live Paper MCP HTML/CSS Canvas Artboards",
      "Production React / Tailwind / TypeScript PRs",
      "Automated Responsive Browser Verification",
      "48-Hour Turnaround SLA Guarantee",
    ],
    clientPitchTemplate: `Subject: 48-Hour Design-to-Production Code Sprints (Powered by Paper MCP + Autonomous CTO/CRO Twins)

Most agencies take 4 weeks to design in Figma and another 4 weeks to hand off code.
At KGU International, our CRO and CTO Digital Twins operate directly inside Paper MCP and isolated engineering computers to design high-converting interfaces and ship verified, production-ready React/Tailwind pull requests in 48 hours.

- $5,000 per 48-Hour Design-to-Code Sprint (Landing page, dashboard, or core product flow)
- $7,500/mo Unlimited Autonomous Design + Engineering Queue

Want us to redesign and ship one of your highest-leverage pages this week?`,
    executionPrompt: `[KGU-REV-PAPER] [KGU-CRO] Launch Paper MCP 48-Hour Design-to-Code Sprint Factory on cro-growth.kgu.internal.

Execute with CTO and COO in isolated worktree computers (\`isolation: "worktree"\`):
1. Connect to Paper MCP (${PAPER_MCP_ENDPOINT}) and design a flagship showcase conversion artboard for KGU International's 48-Hour Design-to-Code Agency.
2. Implement the production component code in an isolated worktree and verify it in your dedicated browser profile (\`preview_open\` with \`reuseExistingTab: false\`).
3. Package the sprint intake checklist, turnaround SLA runbook, and client checkout brief.`,
    autonomousSchedulePrompt: `[KGU-REV-PAPER] [KGU-CRO] 24/7 Autonomous Revenue Loop: Paper MCP Design-to-Code Sprint Factory.
Inspect product UI surfaces, generate fresh Paper MCP conversion concepts, and package before/after design-to-code showcase assets for client acquisition.`,
  },
  {
    id: "autonomous-repo-guardian",
    tag: "[KGU-REV-GUARDIAN]",
    title: "24/7 Autonomous CTO, CISO & FinOps Repo Guardian",
    category: "Recurring DevSecOps & FinOps Subscription",
    pricingModel: "$2,500/mo + 20% Verified Cloud/Token Savings",
    targetMrrUsd: 50_000,
    targetMrrLabel: "$50,000/mo (20 Protected Repositories)",
    leadTwinId: "ciso",
    participatingTwinIds: ["ciso", "cfo", "cto"],
    defaultIntervalMinutes: 60,
    deliverables: [
      "24/7 Zero-Trust Security & Auth Boundary Patrols",
      "Automated Dependency, Type & Flaky Test Fixes",
      "AI Token & Cloud Spend Optimization Audit",
      "Weekly Executive Attestation & ROI Ledger",
    ],
    clientPitchTemplate: `Subject: Cut AI/Cloud spend 30%+ and put a 24/7 CISO + CTO + CFO Twin on your GitHub repo

We run 24/7 autonomous CTO, CISO, and CFO Digital Twins in isolated Git worktrees that continuously patrol repositories for security vulnerabilities, broken tests, type regressions, and wasted AI token / cloud spend.

- Zero-trust security & supply-chain attestation every 30 minutes
- Automated bug-fix and performance PRs in isolated worktrees
- $2,500/mo flat retainer + 20% of verified cloud/token savings (risk-free ROI)

Send over a repo URL and we will run an initial Executive Security & FinOps Audit for your team.`,
    executionPrompt: `[KGU-REV-GUARDIAN] [KGU-CISO] Launch 24/7 Autonomous CTO, CISO & FinOps Repo Guardian Pipeline on ciso-zerotrust.kgu.internal.

Coordinate across CISO, CFO, and CTO in isolated worktrees (\`isolation: "worktree"\`):
1. Run a sample flagship Security, Code Health, and FinOps Token Audit on the current repository to serve as a live customer proof-of-value report.
2. Quantify concrete token caching, model routing, and security hardening wins.
3. Format the findings into a client-ready "KGU Guardian Executive Audit Deliverable" that closes $2,500/mo retainers.`,
    autonomousSchedulePrompt: `[KGU-REV-GUARDIAN] [KGU-CISO] 24/7 Autonomous Revenue Loop: CTO, CISO & FinOps Repo Guardian.
Execute continuous zero-trust security, code quality, and FinOps cost audits and compile client-ready value attestation reports.`,
  },
  {
    id: "kgu-saas-portfolio-factory",
    tag: "[KGU-REV-SAAS]",
    title: "KGU Portfolio SaaS & Self-Serve Checkout Factory",
    category: "Self-Serve Recurring SaaS Subscriptions",
    pricingModel: "$99 - $499/mo Pro & Enterprise Seats",
    targetMrrUsd: 38_000,
    targetMrrLabel: "$38,000/mo (150 Active Pro/Team Seats)",
    leadTwinId: "cto",
    participatingTwinIds: ["cto", "cro", "cfo", "ceo"],
    defaultIntervalMinutes: 90,
    deliverables: [
      "Hosted Multi-Tenant Packaging (t3code, supoclip, cloudroom, tavus.io)",
      "Tiered Pricing Matrix ($99 Starter / $249 Pro / $499 Team)",
      "Self-Serve Onboarding & API Key Provisioning Flow",
      "Automated Release Notes & Product-Led Growth Funnel",
    ],
    clientPitchTemplate: `Subject: KGU International Sovereign AI Workspace - Pro & Team Cloud Seats Now Open

Deploy your own 24/7 autonomous coding, design (Paper MCP), and executive digital twin fleet in 60 seconds:
- Starter ($99/mo): 2 Autonomous Digital Twins + Isolated Worktree Computers
- Pro ($249/mo): Full 6-Twin C-Suite Command Center + Paper MCP Studio + Dedicated Browser Profiles
- Team ($499/mo): Multi-repo orchestration, custom cron cadences, and Zero-Trust CISO/CFO governance

Start your instant workspace trial today.`,
    executionPrompt: `[KGU-REV-SAAS] [KGU-CTO] Launch KGU Portfolio SaaS & Self-Serve Checkout Factory on cto-architect.kgu.internal.

Coordinate across CTO, CRO, CFO, and CEO in isolated worktree computers (\`isolation: "worktree"\`):
1. Audit the current workspace and KGU International product surfaces for self-serve SaaS readiness, pricing tier gating ($99 / $249 / $499), and instant onboarding.
2. Design and verify the pricing & upgrade experience using Paper MCP (${PAPER_MCP_ENDPOINT}) and your dedicated browser computer (\`preview_open\` with \`reuseExistingTab: false\`).
3. Output the SaaS monetization implementation plan and launch copy.`,
    autonomousSchedulePrompt: `[KGU-REV-SAAS] [KGU-CTO] 24/7 Autonomous Revenue Loop: KGU Portfolio SaaS Monetization Factory.
Audit onboarding friction, conversion touchpoints, and self-serve upgrade flows across KGU International software assets.`,
  },
] as const;

export function getRevenuePipelineById(id: RevenuePipelineId): RevenuePipelineDefinition {
  const found = KGU_REVENUE_PIPELINES.find((pipeline) => pipeline.id === id);
  return found ?? KGU_REVENUE_PIPELINES[0]!;
}

export function buildRevenueScheduledTaskTitle(pipeline: RevenuePipelineDefinition): string {
  const leadTwin = getExecutiveTwinById(pipeline.leadTwinId);
  return `${pipeline.tag} ${pipeline.title} · 24/7 Revenue Engine (${leadTwin.workstation.hostname})`;
}

export function matchRevenuePipelineForTask(
  task: Pick<ScheduledTask, "title" | "prompt">,
): RevenuePipelineDefinition | null {
  const haystack = `${task.title}\n${task.prompt}`.toUpperCase();
  for (const pipeline of KGU_REVENUE_PIPELINES) {
    if (haystack.includes(pipeline.tag)) {
      return pipeline;
    }
  }
  return null;
}

export function getExecutiveTwinById(id: ExecutiveTwinId): ExecutiveTwinDefinition {
  const found = KGU_EXECUTIVE_TWINS.find((twin) => twin.id === id);
  return found ?? KGU_EXECUTIVE_TWINS[0]!;
}

export function buildExecutiveScheduledTaskTitle(twin: ExecutiveTwinDefinition): string {
  return `${twin.tag} ${twin.title} · 24/7 Autonomous Twin (${twin.workstation.hostname})`;
}

export function newExecutiveTimestamp(): string {
  return new Date().toISOString();
}

export function buildExecutiveWorkspaceStrategy(
  twin: ExecutiveTwinDefinition,
  mode: ExecutiveWorkspaceIsolationMode = twin.workstation.defaultWorkspaceMode,
  baseRef = "HEAD",
): OrchestrationV2ThreadLaunchWorkspaceStrategy {
  if (mode === "root") {
    return { type: "root" };
  }
  const normalizedBaseRef = baseRef.trim() || "HEAD";
  return {
    type: "worktree",
    baseRef: normalizedBaseRef as Extract<
      OrchestrationV2ThreadLaunchWorkspaceStrategy,
      { readonly type: "worktree" }
    >["baseRef"],
  };
}

export function mergeExecutiveBrowserProfiles(
  existingProfiles: ReadonlyArray<BrowserProfile>,
  maxCount = BROWSER_PROFILE_MAX_COUNT,
): ReadonlyArray<BrowserProfile> {
  const next = [...existingProfiles];
  const existingIds = new Set(existingProfiles.map((profile) => profile.id));

  for (const twin of KGU_EXECUTIVE_TWINS) {
    if (next.length >= maxCount) break;
    if (existingIds.has(twin.workstation.browserProfileId)) continue;
    existingIds.add(twin.workstation.browserProfileId);
    next.push({
      id: twin.workstation.browserProfileId,
      name: twin.workstation.browserProfileName,
      kind: "persistent",
    });
  }

  return next;
}

export function matchExecutiveTwinForTask(
  task: Pick<ScheduledTask, "title" | "prompt">,
): ExecutiveTwinDefinition | null {
  const haystack = `${task.title}\n${task.prompt}`.toUpperCase();
  for (const twin of KGU_EXECUTIVE_TWINS) {
    if (haystack.includes(twin.tag)) {
      return twin;
    }
  }
  return null;
}

export function matchExecutiveTwinForThread(thread: {
  readonly title: string;
}): ExecutiveTwinDefinition | "boardroom" | null {
  const normalized = thread.title.toUpperCase();
  if (normalized.includes(KGU_BOARDROOM_TAG)) {
    return "boardroom";
  }
  for (const twin of KGU_EXECUTIVE_TWINS) {
    if (normalized.includes(twin.tag)) {
      return twin;
    }
  }
  return null;
}

export function buildExecutiveThreadPrompt(
  twin: ExecutiveTwinDefinition,
  customDirective?: string,
): string {
  const trimmed = customDirective?.trim();
  if (!trimmed) {
    return twin.autonomousPrompt;
  }
  return `${twin.directDirectivePrompt}${trimmed}`;
}

export function buildExecutiveWorkstationBootPrompt(twin: ExecutiveTwinDefinition): string {
  return `${twin.tag} Boot Dedicated Executive Workstation: ${twin.workstation.hostname} (${twin.workstation.workstationId})

1. Check your workstation checkout status with \`t3_worktree_status\`. If you are not yet in your isolated git worktree, hand off into a dedicated worktree with \`t3_worktree_handoff\` (or use \`delegate_task\` with \`isolation: "worktree"\`).
2. Open your dedicated executive browser tab using \`preview_open\` (\`reuseExistingTab: false\`) and verify Paper MCP (${PAPER_MCP_ENDPOINT}) availability if visual design work is needed.
3. Execute an immediate executive readiness sweep for your ${twin.department} mandate and report your workstation status.`;
}

export function buildBoardroomSwarmPrompt(
  mission: BoardroomMissionPreset,
  customDirective?: string,
): string {
  const trimmed = customDirective?.trim();
  if (!trimmed) {
    return mission.prompt;
  }
  return `${mission.prompt}\n\nPriority Executive Directive from Chairman/Founder:\n${trimmed}`;
}

export function summarizeCSuiteTelemetry(input: {
  readonly twins?: ReadonlyArray<ExecutiveTwinDefinition>;
  readonly tasks: ReadonlyArray<ScheduledTask>;
  readonly threads: ReadonlyArray<{ readonly title: string }>;
  readonly browserProfiles?: ReadonlyArray<BrowserProfile>;
}): CSuiteTelemetrySummary {
  const twins = input.twins ?? KGU_EXECUTIVE_TWINS;
  let deployedCount = 0;
  let active24x7Count = 0;
  let isolatedWorktreeCount = 0;
  let runningNowCount = 0;
  let totalAutonomousRuns = 0;
  let earliestNextRunMs: number | null = null;
  let nextPulseAt: string | null = null;

  const matchedTasksByTwin = new Map<ExecutiveTwinId, ScheduledTask>();
  const activeRevenuePipelineIds = new Set<RevenuePipelineId>();
  for (const task of input.tasks) {
    const matchedRevenue = matchRevenuePipelineForTask(task);
    if (matchedRevenue) {
      totalAutonomousRuns += task.runCount;
      if (task.lastRunStatus === "running") {
        runningNowCount += 1;
      }
      if (task.enabled) {
        activeRevenuePipelineIds.add(matchedRevenue.id);
      }
    }
    const matched = matchExecutiveTwinForTask(task);
    if (!matched) continue;
    totalAutonomousRuns += task.runCount;
    if (task.lastRunStatus === "running") {
      runningNowCount += 1;
    }
    if (task.enabled && task.nextRunAt) {
      const parsedMs = Date.parse(task.nextRunAt);
      if (!Number.isNaN(parsedMs) && (earliestNextRunMs === null || parsedMs < earliestNextRunMs)) {
        earliestNextRunMs = parsedMs;
        nextPulseAt = task.nextRunAt;
      }
    }
    if (!matchedTasksByTwin.has(matched.id)) {
      matchedTasksByTwin.set(matched.id, task);
    }
  }

  const profileIds = new Set((input.browserProfiles ?? []).map((profile) => profile.id));
  let provisionedBrowserCount = 0;

  for (const twin of twins) {
    if (profileIds.has(twin.workstation.browserProfileId)) {
      provisionedBrowserCount += 1;
    }
    const task = matchedTasksByTwin.get(twin.id);
    if (!task) continue;
    deployedCount += 1;
    if (task.enabled) {
      active24x7Count += 1;
    }
    if (
      task.workspaceStrategy.type === "worktree" ||
      task.workspaceStrategy.type === "existing_worktree"
    ) {
      isolatedWorktreeCount += 1;
    }
  }

  let executiveThreadCount = 0;
  for (const thread of input.threads) {
    if (matchExecutiveTwinForThread(thread) !== null) {
      executiveThreadCount += 1;
    }
  }

  const coveragePercent =
    twins.length === 0 ? 0 : Math.round((active24x7Count / twins.length) * 100);

  return {
    totalTwins: twins.length,
    deployedCount,
    active24x7Count,
    isolatedWorktreeCount,
    provisionedBrowserCount,
    runningNowCount,
    totalAutonomousRuns,
    executiveThreadCount,
    activeRevenuePipelinesCount: activeRevenuePipelineIds.size,
    totalRevenuePipelines: KGU_REVENUE_PIPELINES.length,
    targetMrrUsd: KGU_TOTAL_TARGET_MRR_USD,
    nextPulseAt,
    coveragePercent,
  };
}
