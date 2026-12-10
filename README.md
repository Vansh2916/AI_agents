# Principles of Building AI Agents — Editorial Blog & Interactive Field Guide

An interactive engineering blog and architectural field guide inspired by **Mastra Agent Series — Book 1: *Principles of Building AI Agents*** (by Sam Bhagwat and the Mastra team).

## Topics Covered

1. **The Six Core Building Blocks of AI Agents**
   - **Providers** — Hosted APIs, open-weight inference, model routing, and fallback strategies
   - **Models** — Balancing capability, latency, cost, context windows, and reasoning modes
   - **Prompts** — System instructions, XML/structured delimiters, few-shot "seed crystals", and context engineering
   - **Tools** — Typed schemas, deterministic contracts, structured outputs, and Model Context Protocol (MCP)
   - **Memory** — Thread history, structured Working Memory, Semantic Recall (vector search), and memory processors
   - **Sandboxes** — Ephemeral and stateful isolated runtimes for safe code execution, filesystems, and browser actions

2. **Breaking Down Complex Problems with Agentic Workflows**
   - Choosing between open-ended autonomous loops and deterministic graph workflows
   - Graph primitives: `.then()` chaining, `.branch()` conditional routing, `.parallel()` fan-out, and `suspend()` / `resume()` human-in-the-loop checkpoints
   - Avoiding bloated "god agents" via focused multi-step decomposition

3. **Agent Observability with Tracing and Evals**
   - **Tracing** — OpenTelemetry-style span trees covering LLM calls, token budgets, latency waterfalls, memory lookups, and tool I/O
   - **Evals** — Deterministic assertions, tool-call accuracy, faithfulness, and LLM-as-a-judge regression suites

## Project Structure

```text
.
├── index.html              # Long-form editorial blog & interactive learning components
├── styles/
│   ├── tokens.css          # Design tokens (light/dark editorial palette & typography)
│   ├── layout.css          # Page grid, sticky TOC, reading progress bar, prose typography
│   └── components.css      # Interactive tabs, workflow simulator, trace waterfall, code blocks
├── scripts/
│   ├── content-data.js     # Structured examples for building blocks, workflows, and traces
│   └── interactions.js     # Theme toggle, ScrollSpy, workflow stepper, and trace inspector
└── README.md
```

## Local Preview

Serve the repository with any static HTTP server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.
