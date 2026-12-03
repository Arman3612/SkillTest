# Deployment Guide — AWS Lambda & GitHub

## 1. Upload Project to GitHub

Your `.gitignore` already excludes `node_modules`, `.next`, `.env*.local`, `.data`, `lambda-dist`, and large `.zip` design archives so the repository stays clean.

```bash
git init
git add .
git commit -m "feat: build SkillTrace 3-module Proof-of-Work verifier for HackDays LPU"
git branch -M main
git remote add origin https://github.com/<your-username>/skilltrace-lpu.git
git push -u origin main
```

---

## 2. Deploy to AWS Lambda (Option A — AWS SAM Container + Function URL, Recommended)

Prerequisites: [AWS CLI](https://aws.amazon.com/cli/), [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html), and Docker Desktop.

```bash
aws configure
sam build
sam deploy --guided
```

During `sam deploy --guided`:
- **Stack Name:** `skilltrace-lpu`
- **Parameter `GeminiApiKey`:** paste your Gemini API key (or leave blank for Demo Simulation Mode)
- **Parameter `GeminiModel`:** `gemini-3.8-flash`
- **Parameter `MongoDbUri`:** optional MongoDB Atlas URI (when blank, Lambda uses `/tmp/skilltrace-db.json`)
- Confirm creating IAM roles and allow unauthenticated Lambda Function URL invocation (`AuthType: NONE`).

SAM prints `SkillTraceUrl` (your live `https://...lambda-url.<region>.on.aws/` endpoint) when deployment completes.

---

## 3. Deploy to AWS Lambda (Option B — Zip Bundle + Lambda Web Adapter Layer)

If you prefer deploying a `.zip` without Docker:

```bash
npm run build
npm run lambda:bundle
```

1. Zip the contents of `./lambda-dist` (so `run.sh` and `server.js` are at the zip root).
2. Create an **AWS Lambda** function (Node.js 22.x, x86_64, Memory `1024 MB`, Timeout `30s`).
3. Set Handler to `run.sh` and add environment variables:
   - `AWS_LAMBDA_EXEC_WRAPPER=/opt/bootstrap`
   - `PORT=3000`
   - `GEMINI_API_KEY=<your-key>`
4. Attach the official **AWS Lambda Web Adapter** public layer for your region (`arn:aws:lambda:<region>:753240598075:layer:LambdaAdapterLayerX86:25`).
5. Enable **Function URL** (`AuthType: NONE`).
