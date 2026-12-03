# SkillTrace — Project Conversation & Architecture Record

**Event:** HackDays LPU (3rd December 2026 — Major League Hacking Hack Day powered by Gemini)  
**Folder:** `C:\Users\LENOVO\Desktop\skilltest`  
**Chosen Idea:** **SkillTrace** — Live Oral-Defense & Proof-of-Work Builder Verifier

---

## 1. Why SkillTrace Was Chosen
- Directly aligns with HackDays LPU's theme (*"step beyond tutorials... builder mindset"*).
- Solves a concrete real-world problem for **hackathons, university evaluations, and technical hiring**: verifying who actually understands the architecture, edge cases, and failure modes of submitted code vs. blindly copy-pasting AI or tutorial code.
- Stands out from generic chatbot projects by inspecting real GitHub repositories/snippets and grading live voice/text oral defenses.

## 2. Design & Architectural Requirements Captured
1. **3-Module Structure (inspired by `beat-the-mess-rush`):**
   - `builder` (`features/builder/`, `app/builder/`, `app/api/builder/...`)
   - `evaluator` (`features/evaluator/`, `app/api/evaluator/...`)
   - `reviewer` (`features/reviewer/`, `app/reviewer/`, `app/api/reviewer/...`)
2. **UI Inspiration (from uploaded Figma/UI archives in `skilltest`):**
   - **Selora (`ui8-selora-saas-startup-landing-page-template.zip`):** Deep obsidian-teal radial backdrop (`#060b0f`), cyan/emerald glow, centered display hero with pill CTA buttons, and an interactive dark SaaS dashboard preview window.
   - **Saasmo (`saasmo-saas-website-designfig.zip`):** Clean `Plus Jakarta Sans` typography, high-contrast rounded metric/KPI cards, and status pill badges.
3. **Deployment Targets:**
   - **AWS Lambda** via `output: "standalone"` + AWS SAM (`template.yaml`, `Dockerfile`, `run.sh`, `scripts/build-lambda-zip.mjs`).
   - **GitHub** ready with `.gitignore` excluding large `.zip` UI archives, `.env*`, and build artifacts.
