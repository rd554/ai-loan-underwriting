# AI Loan Underwriting — Architecture Demo

A **static, interactive frontend simulation** that visually demonstrates how an AI-powered loan underwriting system works end-to-end. Built for education and demos — no backend, no build step.

[![Static Site](https://img.shields.io/badge/Deploy-Netlify%20Drop-00C7B7?style=flat&logo=netlify)](https://app.netlify.com/drop)

---

## What it does

- **Left panel:** Enter borrower details (name, CIBIL score, income, loan amount, employment).
- **Center:** Live **system architecture diagram** — nodes light up step-by-step as data flows: Data Sources → Pipeline → Embeddings → Vector DB → **Orchestration** (hub) → LLM → Guardrails → Underwriting App → Decision.
- **Right panel:** Simulated **underwriting decision** — risk level, approval probability, suggested interest rate, monthly EMI (₹), and AI reasoning.

No real underwriting happens; the app simulates the flow and computes a demo decision from your inputs.

---

## Tech stack

- **HTML** — structure
- **CSS** — layout, animations, responsive 3-column dashboard
- **Vanilla JavaScript** — pipeline animation, node activation, simulated scoring

No frameworks, no build step. Open `index.html` in a browser or deploy as a static site.

---

## Run locally

```bash
# Clone the repo
git clone https://github.com/rd554/ai-loan-underwriting.git
cd ai-loan-underwriting

# Open in browser (or use any static server)
open index.html
# Or: python3 -m http.server 8000
```

---

## Deploy (e.g. Netlify)

1. Drag the project folder onto [Netlify Drop](https://app.netlify.com/drop), or  
2. Connect the GitHub repo in Netlify and deploy with **build command** left empty and **publish directory** set to `/` (root).

---

## Project structure

```
.
├── index.html   # Single-page app
├── style.css    # Layout, nodes, animations, responsive
├── script.js    # Architecture graph, pipeline simulation, scoring
└── README.md
```

---

## Architecture (simulated)

| Component | Role in demo |
|-----------|----------------|
| Data Sources | Credit, bank, tax, employment data |
| Data Pipeline | Clean & normalize inputs |
| Embedding Model | Document → vectors (semantic search) |
| Vector Database | Store/retrieve embeddings |
| **Orchestration** | Central hub — routes to agent, APIs, LLM |
| AI Agent | Decides which tools/APIs to call |
| APIs / Plugins | External data (e.g. Serp, Zapier) |
| LLM Cache | Cache repeated LLM calls |
| LLM Processing | Risk reasoning & scoring |
| LLMOps | Logging & monitoring |
| Validation / Guardrails | Fairness & compliance checks |
| Underwriting App | Assembles final decision |
| Decision Output | Risk, rate, EMI, reasoning |
| Feedback Loop | (Simulated) model improvement |

---

## Indian context

- **CIBIL score** (300–900)
- **Currency:** ₹ (INR) for income, loan amount, monthly EMI
- **Defaults:** e.g. ₹12L income, ₹50L loan, 20-year term
- Reasoning mentions **RBI fair-lending** (simulated compliance)

---

## License

MIT (or your choice). Use and adapt freely for demos and learning.
