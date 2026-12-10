/**
 * Structured content powering the interactive Mastra Book 1 widgets:
 * 1. Six Agent Building Blocks Explorer
 * 2. Agentic Workflow Decomposition Simulator
 * 3. Observability Trace Waterfall & Evals Inspector
 */

window.MASTRA_GUIDE_DATA = {
  buildingBlocks: {
    providers: {
      label: "Providers",
      role: "Inference Gateway & Routing Layer",
      principle:
        "Decouple agent logic from any single vendor API so you can swap hosted providers, route across regions, and fall back gracefully during rate limits or outages.",
      pitfall:
        "Hardcoding a single vendor SDK inside business logic makes cost optimization, failover, and local open-weight testing painful.",
      tradeoffLabel: "Primary Axis",
      tradeoffValue: "Reliability & Portability vs. Vendor-Specific Features",
      bookRef: "Book 1 · Part II: Providers & Routing",
      filename: "agent-provider.ts",
      code: `import { Agent } from "@mastra/core/agent";

// Unified model string keeps provider routing declarative
export const supportAgent = new Agent({
  name: "support-triage-agent",
  instructions: "Diagnose billing and API errors concisely.",
  // Easily swap "openai/gpt-4o" <-> "anthropic/claude-3-7-sonnet"
  // or route to local/open-weight endpoints via a gateway
  model: "anthropic/claude-sonnet-4-5",
});`
    },
    models: {
      label: "Models",
      role: "Reasoning, Cost & Latency Engine",
      principle:
        "Match model class to task complexity: use fast, inexpensive models for classification and extraction, and reserve frontier or reasoning models for ambiguous multi-step synthesis.",
      pitfall:
        "Defaulting to the largest reasoning model for every trivial step inflates p95 latency and burns token budgets unnecessarily.",
      tradeoffLabel: "Primary Axis",
      tradeoffValue: "Intelligence & Context Window vs. Latency & Cost",
      bookRef: "Book 1 · Part II: Model Selection",
      filename: "model-routing.ts",
      code: `// Tiered model selection inside a multi-step pipeline
const routerModel = "openai/gpt-4o-mini";     // Fast intent classification
const plannerModel = "anthropic/claude-opus-4"; // Deep architectural reasoning
const embedModel = "openai/text-embedding-3-small"; // Vector recall

export async function routeTask(complexity: "low" | "high") {
  return complexity === "low" ? routerModel : plannerModel;
}`
    },
    prompts: {
      label: "Prompts",
      role: "Behavioral Contract & Context Framing",
      principle:
        "Great prompts act like specifications: define role, constraints, edge cases, XML/markdown delimiters, and few-shot 'seed crystal' examples that anchor output tone and structure.",
      pitfall:
        "Vague, contradictory instructions force the model to guess intent, causing erratic formatting and silent policy drift.",
      tradeoffLabel: "Primary Axis",
      tradeoffValue: "Instruction Precision vs. Context Token Overhead",
      bookRef: "Book 1 · Part I: Prompt Engineering",
      filename: "system-prompt.ts",
      code: `export const researchPrompt = \`
<role>
You are a senior systems engineer writing concise incident summaries.
</role>

<rules>
- Cite only observed log lines and tool outputs.
- If root cause is uncertain, explicitly list missing evidence.
</rules>

<example>
Input: HTTP 502 spike on /checkout after deploy #412
Output: {"severity": "high", "suspect": "deploy #412", "nextAction": "rollback"}
</example>
\`;`
    },
    tools: {
      label: "Tools",
      role: "Deterministic Capabilities & External Actions",
      principle:
        "Tools are the bridge from text generation to real-world execution. Clear descriptions, strict Zod/JSON schemas, and Model Context Protocol (MCP) integrations minimize malformed calls.",
      pitfall:
        "Exposing 40 overlapping tools with ambiguous parameter names overwhelms model attention and leads to wrong tool selection.",
      tradeoffLabel: "Primary Axis",
      tradeoffValue: "Capability Breadth vs. Tool Selection Accuracy",
      bookRef: "Book 1 · Part II: Tools & MCP",
      filename: "query-tool.ts",
      code: `import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export const fetchServiceLogs = createTool({
  id: "fetch-service-logs",
  description: "Fetch recent error logs for a service within a time window.",
  inputSchema: z.object({
    service: z.enum(["auth", "checkout", "billing"]),
    minutesAgo: z.number().int().min(1).max(120),
  }),
  execute: async ({ context }) => {
    return await queryLogStore(context.service, context.minutesAgo);
  },
});`
    },
    memory: {
      label: "Memory",
      role: "Working State & Semantic Recall",
      principle:
        "Separate short-term thread history from structured Working Memory (persistent user/task facts) and Semantic Recall (vector lookup over past episodes) managed by memory processors.",
      pitfall:
        "Stuffing raw conversation logs into every prompt overflows context limits and buries critical constraints in irrelevant chatter.",
      tradeoffLabel: "Primary Axis",
      tradeoffValue: "Continuity & Personalization vs. Retrieval Noise",
      bookRef: "Book 1 · Part II: Working Memory & Recall",
      filename: "agent-memory.ts",
      code: `import { Memory } from "@mastra/memory";

export const agentMemory = new Memory({
  options: {
    lastMessages: 12, // Bounded short-term thread window
    semanticRecall: {
      topK: 4,        // Retrieve top-4 relevant past episodes
      messageRange: 2,
    },
    workingMemory: {
      enabled: true,  // Compact, persistent structured user state
      template: "# User Profile\\n- Stack:\\n- Preferred Tone:\\n",
    },
  },
});`
    },
    sandboxes: {
      label: "Sandboxes",
      role: "Isolated Runtime & Filesystem Boundary",
      principle:
        "Whenever an agent writes code, runs shell commands, or automates a browser, execute inside an ephemeral or scoped micro-VM/container sandbox so mistakes never touch production hosts.",
      pitfall:
        "Running LLM-generated shell commands or file writes directly on the host server exposes secrets, filesystems, and network interfaces.",
      tradeoffLabel: "Primary Axis",
      tradeoffValue: "Execution Power vs. Blast-Radius Isolation",
      bookRef: "Book 1 · Sandboxes & Safe Execution",
      filename: "sandbox-runner.ts",
      code: `export async function runInSandbox(repoDiff: string) {
  // Ephemeral container with network egress disabled and CPU/time caps
  const box = await sandboxPool.acquire({
    image: "node:22-alpine",
    timeoutMs: 15_000,
    network: "none",
  });

  try {
    await box.fs.writeFile("/workspace/patch.diff", repoDiff);
    return await box.exec("git apply patch.diff && npm test");
  } finally {
    await box.destroy(); // Guaranteed cleanup after run
  }
}`
    }
  },

  workflowSteps: [
    {
      id: "ingest",
      stepLabel: "Step 01",
      title: "Validate Alert Payload",
      type: "Deterministic Step",
      primitive: ".then(parseAlert)",
      summary:
        "No LLM needed here. Normalizes incoming PagerDuty/webhook JSON with a Zod schema, extracts service ID and commit SHA, and rejects malformed payloads immediately.",
      input: `{ "service": "checkout-api", "errorRate": 0.14, "deploySha": "8f3c2a" }`,
      output: `{ "valid": true, "service": "checkout-api", "windowMins": 15 }`
    },
    {
      id: "parallel",
      stepLabel: "Step 02",
      title: "Gather Telemetry & History",
      type: "Parallel Fan-Out",
      primitive: ".parallel([fetchLogs, recallIncidents, diffCommit])",
      summary:
        "Runs three independent I/O operations concurrently: recent error logs, Semantic Recall over past incidents, and the git diff for the suspect deploy.",
      input: `{ "service": "checkout-api", "deploySha": "8f3c2a" }`,
      output: `{ "logsCount": 42, "similarPastIncident": "INC-204 (timeout)", "changedFiles": 3 }`
    },
    {
      id: "branch",
      stepLabel: "Step 03",
      title: "Route by Severity",
      type: "Conditional Branch",
      primitive: ".branch([[isCritical, rootCauseAgent], [isMinor, quickSummary]])",
      summary:
        "Avoids invoking a heavy reasoning agent on low-impact noise. Only critical incidents enter the deep diagnostic agent loop with structured output.",
      input: `{ "errorRate": 0.14, "threshold": 0.05 }`,
      output: `{ "route": "rootCauseAgent", "hypothesis": "Missing Redis pool timeout in 8f3c2a" }`
    },
    {
      id: "sandbox",
      stepLabel: "Step 04",
      title: "Verify Fix in Sandbox",
      type: "Isolated Execution",
      primitive: ".then(runSandboxTests)",
      summary:
        "The diagnostic agent proposes a patch, and a sandboxed container applies it and executes the integration test suite before any human sees the PR.",
      input: `{ "patchFile": "src/redisClient.ts", "testCmd": "npm test -- redis" }`,
      output: `{ "sandboxExitCode": 0, "testsPassed": 18, "durationMs": 3420 }`
    },
    {
      id: "suspend",
      stepLabel: "Step 05",
      title: "Human Approval Gate",
      type: "Suspend & Resume",
      primitive: "await suspend({ reason: 'Approve production rollback/PR' })",
      summary:
        "Workflow state persists safely at zero compute cost while waiting for an on-call engineer to inspect the verified patch and click Approve via resume().",
      input: `{ "prDraft": "#914", "verifiedInSandbox": true }`,
      output: `{ "status": "SUSPENDED -> RESUMED", "approvedBy": "oncall-lead" }`
    }
  ],

  traceSpans: [
    {
      id: "root",
      name: "workflow.incident-triage",
      kind: "Workflow",
      startPct: 0,
      widthPct: 100,
      durationMs: 2480,
      color: "var(--accent-primary)",
      tokens: "2,140 total tokens",
      cost: "$0.0084",
      payload: `span: workflow.incident-triage
status: OK
stepsCompleted: 4/4 (paused at suspend gate)
traceId: tr_91a7c4e02b88`,
      evals: [
        { label: "Task Completion: 1.00", pass: true },
        { label: "Latency Budget (<3s): PASS", pass: true }
      ]
    },
    {
      id: "memory",
      name: "memory.semantic-recall",
      kind: "Memory",
      startPct: 4,
      widthPct: 14,
      durationMs: 340,
      color: "var(--accent-emerald)",
      tokens: "380 context tokens",
      cost: "$0.0001",
      payload: `query: "checkout-api timeout after deploy"
vectorStore: pgvector (topK: 4)
matched: ["INC-204: Redis socket exhaustion"]
similarity: 0.91`,
      evals: [
        { label: "Context Relevancy: 0.94", pass: true },
        { label: "Working Memory Sync: OK", pass: true }
      ]
    },
    {
      id: "llm-plan",
      name: "llm.anthropic.sonnet",
      kind: "Model Call",
      startPct: 19,
      widthPct: 38,
      durationMs: 940,
      color: "var(--accent-secondary)",
      tokens: "1,120 in / 290 out",
      cost: "$0.0056",
      payload: `model: anthropic/claude-sonnet-4-5
promptHash: prm_44f1
decision: call tool "fetch-service-logs" -> inspect redisClient.ts`,
      evals: [
        { label: "Faithfulness: 0.96", pass: true },
        { label: "Hallucination Check: 0 flags", pass: true }
      ]
    },
    {
      id: "tool-call",
      name: "tool.fetch-service-logs",
      kind: "Tool Execution",
      startPct: 58,
      widthPct: 12,
      durationMs: 290,
      color: "var(--accent-amber)",
      tokens: "0 tokens (deterministic)",
      cost: "$0.0000",
      payload: `args: { "service": "checkout", "minutesAgo": 15 }
schemaValidation: Zod PASS
recordsReturned: 42`,
      evals: [
        { label: "Tool Call Accuracy: 1.00", pass: true },
        { label: "Schema Adherence: PASS", pass: true }
      ]
    },
    {
      id: "sandbox-exec",
      name: "sandbox.verify-patch",
      kind: "Sandbox",
      startPct: 71,
      widthPct: 27,
      durationMs: 670,
      color: "var(--accent-purple)",
      tokens: "350 synthesis tokens",
      cost: "$0.0027",
      payload: `container: node:22-alpine (network=none)
command: "git apply patch.diff && npm test -- redis"
exitCode: 0 (18/18 tests passed)`,
      evals: [
        { label: "Sandbox Isolation: STRICT", pass: true },
        { label: "Cost Efficiency: Review optional", pass: false }
      ]
    }
  ]
};
