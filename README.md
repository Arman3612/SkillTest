# SkillTrace — Proof-of-Work Oral Defense & Builder Verifier

Built for **HackDays LPU (MLH Hack Day powered by Gemini)**.  
SkillTrace verifies whether a developer genuinely understands the code they submitted by inspecting their actual GitHub repository or code snippet with **Google Gemini AI** and running an interactive 3-minute **oral defense**—producing a tamper-evident Proof-of-Work score card and Judge Console.

---

## Modular 3-Module Architecture

```text
skilltest/
├── app/
│   ├── page.js                                    # Selora-inspired dark SaaS landing page
│   ├── builder/page.js                            # Module 1 UI — Builder Oral Defense Portal
│   ├── reviewer/page.js                           # Module 3 UI — Judge & Recruiter Console
│   ├── verify/[sessionId]/page.js                 # Public Proof-of-Work Certificate Page
│   └── api/
│       ├── builder/
│       │   ├── sessions/route.js                  # GET list, POST start oral defense
│       │   └── sessions/[sessionId]/
│       │       ├── route.js                       # GET session details
│       │       └── answer/route.js                # POST submit & grade defense answer
│       ├── evaluator/
│       │   ├── health/route.js                    # GET Gemini & storage diagnostics
│       │   ├── analyze/route.js                   # POST standalone code analyzer
│       │   └── grade/route.js                     # POST standalone oral answer grader
│       └── reviewer/
│           ├── submissions/route.js               # GET leaderboard & KPI stats
│           ├── submissions/[sessionId]/route.js   # GET dossier, PATCH judge decision
│           └── verify/[hash]/route.js             # GET certificate lookup by ST- hash
├── features/
│   ├── builder/                                   # Module 1 business logic + UI + tests
│   ├── evaluator/                                 # Module 2 Gemini code-analyzer + grader
│   └── reviewer/                                  # Module 3 judge dashboard + service + tests
├── lib/
│   ├── domain-contracts.js                        # Shared enums & validation helpers
│   ├── api-response.js                            # Uniform JSON response & error handling
│   ├── gemini-client.js                           # @google/genai Interactions API client
│   ├── github-fetcher.js                          # Public GitHub repo tree & file inspector
│   ├── scoring.js                                 # Weighted Proof-of-Work & SHA-256 hash
│   └── store.js                                   # MongoDB or zero-config JSON store
├── template.yaml                                  # AWS SAM + Lambda Function URL template
├── Dockerfile                                     # AWS Lambda Web Adapter container image
├── run.sh                                         # Lambda zip-layer startup script
└── DEPLOYMENT.md                                  # AWS Lambda + GitHub deployment guide
```

---

## Quick Start (Local)

```bash
npm install
cp .env.example .env.local
# Add GEMINI_API_KEY in .env.local (or test right away using Demo Simulation Mode!)
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```
