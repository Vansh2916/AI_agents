/**
 * Client-side interactivity for the Mastra Book 1 AI Agents Field Guide:
 * - Light / Dark theme toggle with localStorage persistence
 * - Reading progress bar & Table of Contents ScrollSpy
 * - Copy-to-clipboard buttons on all code blocks
 * - Interactive 6-Pillar Building Blocks Explorer
 * - Interactive 5-Step Agentic Workflow Simulator
 * - Interactive OpenTelemetry Trace Waterfall & Eval Inspector
 */

(function () {
  "use strict";

  const data = window.MASTRA_GUIDE_DATA;
  if (!data) return;

  /* ------------------------------------------------------------------------
     1. Theme Persistence
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById("theme-toggle");
  const rootEl = document.documentElement;

  function applyTheme(theme) {
    rootEl.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
      themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    }
  }

  const savedTheme = localStorage.getItem("ai-agents-theme");
  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next =
        rootEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem("ai-agents-theme", next);
      applyTheme(next);
    });
  }

  /* ------------------------------------------------------------------------
     2. Reading Progress Bar & TOC ScrollSpy
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("reading-progress");
  const tocLinks = Array.from(document.querySelectorAll(".toc-list a"));
  const trackedSections = tocLinks
    .map((link) => {
      const id = link.getAttribute("href")?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  function updateReadingState() {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }

    let currentId = trackedSections[0]?.id;
    const offset = 130;
    for (const sec of trackedSections) {
      if (sec.getBoundingClientRect().top <= offset) {
        currentId = sec.id;
      }
    }
    tocLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("active", isMatch);
    });
  }

  window.addEventListener("scroll", updateReadingState, { passive: true });
  updateReadingState();

  /* ------------------------------------------------------------------------
     3. Copy-to-Clipboard for Code Blocks
     ------------------------------------------------------------------------ */
  function attachCopyHandler(btn, getText) {
    if (!btn) return;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(getText());
        const original = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.textContent = original;
        }, 1500);
      } catch {
        btn.textContent = "Copy failed";
      }
    });
  }

  document.querySelectorAll(".code-block[data-static-copy]").forEach((block) => {
    const btn = block.querySelector(".code-copy-btn");
    const codeEl = block.querySelector("pre code");
    attachCopyHandler(btn, () => codeEl?.textContent || "");
  });

  /* ------------------------------------------------------------------------
     4. Interactive Building Blocks Explorer
     ------------------------------------------------------------------------ */
  const blockTabs = document.querySelectorAll("[data-block-key]");
  const blockTitle = document.getElementById("block-title");
  const blockRole = document.getElementById("block-role");
  const blockPrinciple = document.getElementById("block-principle");
  const blockPitfall = document.getElementById("block-pitfall");
  const blockTradeoffLabel = document.getElementById("block-tradeoff-label");
  const blockTradeoffValue = document.getElementById("block-tradeoff-value");
  const blockBookRef = document.getElementById("block-book-ref");
  const blockFilename = document.getElementById("block-filename");
  const blockCode = document.getElementById("block-code");
  const blockCopyBtn = document.getElementById("block-copy-btn");

  function renderBlock(key) {
    const item = data.buildingBlocks[key];
    if (!item) return;

    blockTabs.forEach((btn) => {
      const active = btn.getAttribute("data-block-key") === key;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (blockTitle) blockTitle.textContent = item.label;
    if (blockRole) blockRole.textContent = item.role;
    if (blockPrinciple) blockPrinciple.textContent = item.principle;
    if (blockPitfall) blockPitfall.textContent = item.pitfall;
    if (blockTradeoffLabel) blockTradeoffLabel.textContent = item.tradeoffLabel;
    if (blockTradeoffValue) blockTradeoffValue.textContent = item.tradeoffValue;
    if (blockBookRef) blockBookRef.textContent = item.bookRef;
    if (blockFilename) blockFilename.textContent = item.filename;
    if (blockCode) blockCode.textContent = item.code;
  }

  blockTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      renderBlock(btn.getAttribute("data-block-key"));
    });
  });

  attachCopyHandler(blockCopyBtn, () => blockCode?.textContent || "");
  renderBlock("providers");

  /* ------------------------------------------------------------------------
     5. Interactive Agentic Workflow Simulator
     ------------------------------------------------------------------------ */
  const wfContainer = document.getElementById("wf-nodes");
  const wfStepTitle = document.getElementById("wf-step-title");
  const wfStepPrimitive = document.getElementById("wf-step-primitive");
  const wfStepSummary = document.getElementById("wf-step-summary");
  const wfStepInput = document.getElementById("wf-step-input");
  const wfStepOutput = document.getElementById("wf-step-output");
  const wfPrevBtn = document.getElementById("wf-prev");
  const wfNextBtn = document.getElementById("wf-next");

  let activeWorkflowIdx = 0;

  function renderWorkflow(index) {
    const steps = data.workflowSteps;
    activeWorkflowIdx = (index + steps.length) % steps.length;
    const step = steps[activeWorkflowIdx];

    if (wfContainer) {
      wfContainer.innerHTML = "";
      steps.forEach((s, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wf-node";
        if (idx === activeWorkflowIdx) btn.classList.add("active");
        else if (idx < activeWorkflowIdx) btn.classList.add("completed");

        btn.innerHTML = `
          <span class="wf-step-num">${s.stepLabel}</span>
          <span class="wf-node-title">${s.title}</span>
          <span class="wf-node-type">${s.type}</span>
        `;
        btn.addEventListener("click", () => renderWorkflow(idx));
        wfContainer.appendChild(btn);
      });
    }

    if (wfStepTitle)
      wfStepTitle.textContent = `${step.stepLabel}: ${step.title}`;
    if (wfStepPrimitive) wfStepPrimitive.textContent = step.primitive;
    if (wfStepSummary) wfStepSummary.textContent = step.summary;
    if (wfStepInput) wfStepInput.textContent = step.input;
    if (wfStepOutput) wfStepOutput.textContent = step.output;
  }

  if (wfPrevBtn)
    wfPrevBtn.addEventListener("click", () =>
      renderWorkflow(activeWorkflowIdx - 1)
    );
  if (wfNextBtn)
    wfNextBtn.addEventListener("click", () =>
      renderWorkflow(activeWorkflowIdx + 1)
    );
  renderWorkflow(0);

  /* ------------------------------------------------------------------------
     6. Interactive Observability Trace Waterfall & Evals
     ------------------------------------------------------------------------ */
  const traceList = document.getElementById("trace-list");
  const traceTitle = document.getElementById("trace-detail-title");
  const traceMeta = document.getElementById("trace-detail-meta");
  const tracePayload = document.getElementById("trace-detail-payload");
  const traceEvals = document.getElementById("trace-detail-evals");

  function renderTrace(selectedId) {
    const spans = data.traceSpans;
    const selected = spans.find((s) => s.id === selectedId) || spans[0];

    if (traceList) {
      traceList.innerHTML = "";
      spans.forEach((span) => {
        const row = document.createElement("div");
        row.className = "trace-row";
        if (span.id === selected.id) row.classList.add("active");
        row.setAttribute("role", "button");
        row.setAttribute("tabindex", "0");

        row.innerHTML = `
          <span class="trace-name" title="${span.name}">${span.name}</span>
          <div class="trace-bar-track">
            <div class="trace-bar-fill" style="left:${span.startPct}%;width:${span.widthPct}%;background:${span.color};"></div>
          </div>
          <span class="trace-duration">${span.durationMs} ms</span>
        `;

        const selectHandler = () => renderTrace(span.id);
        row.addEventListener("click", selectHandler);
        row.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selectHandler();
          }
        });
        traceList.appendChild(row);
      });
    }

    if (traceTitle)
      traceTitle.textContent = `${selected.name} (${selected.kind})`;
    if (traceMeta)
      traceMeta.textContent = `${selected.durationMs} ms · ${selected.tokens} · ${selected.cost}`;
    if (tracePayload) tracePayload.textContent = selected.payload;

    if (traceEvals) {
      traceEvals.innerHTML = "";
      selected.evals.forEach((ev) => {
        const pill = document.createElement("span");
        pill.className = `eval-pill${ev.pass ? "" : " warn"}`;
        pill.textContent = ev.label;
        traceEvals.appendChild(pill);
      });
    }
  }

  renderTrace("root");
})();
