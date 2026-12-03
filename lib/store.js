import fs from "node:fs/promises";
import path from "node:path";
import { MongoClient } from "mongodb";
import {
  DEFENSE_STATUSES,
  REVIEW_DECISIONS,
  RISK_LEVELS,
  SUBMISSION_SOURCES,
  TRACKS,
} from "./domain-contracts.js";

const COLLECTION_NAME = "skilltrace_submissions";

let mongoClientPromise = null;

function getDbFilePath() {
  if (process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return "/tmp/skilltrace-db.json";
  }
  return path.join(process.cwd(), ".data", "skilltrace-db.json");
}

function buildSeedSubmissions() {
  return [
    {
      id: "st-lpu-101",
      builderName: "Aarav Sharma",
      builderHandle: "@aarav-builds",
      track: TRACKS.FULLSTACK,
      sourceType: SUBMISSION_SOURCES.GITHUB,
      repoTitle: "aarav-builds/campus-transit-pulse",
      repoUrl: "https://github.com/aarav-builds/campus-transit-pulse",
      aiMode: "GEMINI_LIVE",
      status: DEFENSE_STATUSES.COMPLETED,
      reviewDecision: REVIEW_DECISIONS.VERIFIED,
      reviewerNote:
        "Strong grasp of WebSocket backpressure and Redis fallback logic.",
      analysis: {
        summary:
          "Next.js + Redis pub/sub shuttle tracker with optimistic ETA reconciliation.",
        detectedStack: ["Next.js", "Redis", "Tailwind CSS", "SSE"],
        hotspots: [
          "app/api/telemetry/stream/route.js — SSE heartbeat & stale client cleanup",
          "lib/eta-kalman.js — 1D smoothing filter for noisy GPS pings",
        ],
      },
      questions: [
        {
          index: 1,
          focusFile: "app/api/telemetry/stream/route.js",
          difficulty: "INTERMEDIATE",
          question:
            "Why did you choose Server-Sent Events over WebSockets in route.js, and how do you prevent memory leaks when mobile clients drop?",
          targetConcept: "SSE lifecycle & AbortSignal cleanup",
        },
        {
          index: 2,
          focusFile: "lib/eta-kalman.js",
          difficulty: "DEEP_DIVE",
          question:
            "In your ETA smoother, what happens when a shuttle stops at a gate for 4 minutes without emitting GPS deltas?",
          targetConcept: "State decay & edge-case handling",
        },
      ],
      evaluations: [
        {
          questionIndex: 1,
          answer:
            "Shuttle telemetry is one-way server-to-client, so SSE works cleanly over standard HTTP/Lambda Function URLs without sticky WebSocket state. On request.signal abort we clear the setInterval and unsubscribe the listener.",
          scores: {
            architecture: 92,
            implementation: 90,
            debugging: 88,
            authenticity: 95,
          },
          verdict: "Explained exact cleanup mechanism and protocol trade-off.",
          strengths: [
            "Clear protocol justification",
            "Explicit AbortSignal cleanup",
          ],
          gaps: [],
        },
        {
          questionIndex: 2,
          answer:
            "Right now the velocity decays only on new packets, so during a 4-minute halt the ETA freezes until the next ping. I'd add a staleness penalty based on lastUpdated timestamp.",
          scores: {
            architecture: 88,
            implementation: 86,
            debugging: 91,
            authenticity: 94,
          },
          verdict: "Honest identification of real flaw and concrete fix.",
          strengths: ["Pinpointed real edge case", "Pragmatic mitigation"],
          gaps: ["Timestamp staleness decay not yet implemented"],
        },
      ],
      summary: {
        proofScore: 90,
        dimensions: {
          architecture: 90,
          implementation: 88,
          debugging: 90,
          authenticity: 95,
        },
        authenticityRisk: RISK_LEVELS.LOW,
        strengths: [
          "Clear protocol justification",
          "Explicit AbortSignal cleanup",
          "Pinpointed real edge case",
        ],
        conceptGaps: ["Timestamp staleness decay not yet implemented"],
        verificationHash: "ST-9A4F2C81E0B73D12",
      },
      lastInteractionId: null,
      createdAt: "2026-12-03T04:15:00.000Z",
      updatedAt: "2026-12-03T04:22:00.000Z",
    },
    {
      id: "st-lpu-102",
      builderName: "Riya Verma",
      builderHandle: "@riya-ml",
      track: TRACKS.AI_ML,
      sourceType: SUBMISSION_SOURCES.SNIPPET,
      repoTitle: "agri-leaf-triage-worker",
      repoUrl: "",
      aiMode: "GEMINI_LIVE",
      status: DEFENSE_STATUSES.FLAGGED,
      reviewDecision: REVIEW_DECISIONS.FOLLOW_UP,
      reviewerNote:
        "Needs live judge check on batch concurrency & retry backoff.",
      analysis: {
        summary:
          "Python/Node async image classifier pipeline with Gemini multimodal scoring.",
        detectedStack: ["Node.js", "Gemini API", "Sharp", "DynamoDB"],
        hotspots: [
          "worker/batch-classify.js — Promise.all without concurrency cap",
          "lib/confidence-gate.js — threshold calibration",
        ],
      },
      questions: [
        {
          index: 1,
          focusFile: "worker/batch-classify.js",
          difficulty: "INTERMEDIATE",
          question:
            "Your batch classifier fires Promise.all across every uploaded leaf photo. What happens under rate limits or 50 concurrent uploads?",
          targetConcept: "Concurrency limits & exponential backoff",
        },
      ],
      evaluations: [
        {
          questionIndex: 1,
          answer:
            "It runs in parallel so it is fast, and Promises handle errors automatically.",
          scores: {
            architecture: 52,
            implementation: 48,
            debugging: 40,
            authenticity: 44,
          },
          verdict:
            "Vague answer; missed Promise.all fail-fast behavior and rate-limit storms.",
          strengths: [],
          gaps: [
            "Missed Promise.all fail-fast behavior",
            "No concurrency semaphore or retry backoff strategy",
          ],
        },
      ],
      summary: {
        proofScore: 46,
        dimensions: {
          architecture: 52,
          implementation: 48,
          debugging: 40,
          authenticity: 44,
        },
        authenticityRisk: RISK_LEVELS.HIGH,
        strengths: [],
        conceptGaps: [
          "Missed Promise.all fail-fast behavior",
          "No concurrency semaphore or retry backoff strategy",
        ],
        verificationHash: "ST-44E8B109C7F12A63",
      },
      lastInteractionId: null,
      createdAt: "2026-12-03T05:00:00.000Z",
      updatedAt: "2026-12-03T05:06:00.000Z",
    },
  ];
}

async function getMongoCollection() {
  const uri = (process.env.MONGODB_URI || "").trim();
  if (!uri) return null;

  if (!mongoClientPromise) {
    const client = new MongoClient(uri);
    mongoClientPromise = client.connect();
  }

  const client = await mongoClientPromise;
  const dbName = (process.env.MONGODB_DB_NAME || "skilltrace").trim();
  const collection = client.db(dbName).collection(COLLECTION_NAME);

  const count = await collection.estimatedDocumentCount();
  if (count === 0) {
    await collection.insertMany(buildSeedSubmissions());
  }

  return collection;
}

async function readLocalStore() {
  const filePath = getDbFilePath();
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.submissions)) {
      return parsed;
    }
  } catch {
    // initialize below
  }

  const seeded = { submissions: buildSeedSubmissions() };
  await writeLocalStore(seeded);
  return seeded;
}

async function writeLocalStore(data) {
  const filePath = getDbFilePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

export function getStorageMode() {
  if ((process.env.MONGODB_URI || "").trim()) {
    return "MONGODB";
  }
  return process.env.AWS_LAMBDA_FUNCTION_NAME ? "LAMBDA_TMP_JSON" : "LOCAL_JSON";
}

export async function listSubmissions() {
  const collection = await getMongoCollection();
  if (collection) {
    const docs = await collection
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
    return docs;
  }

  const db = await readLocalStore();
  return [...db.submissions].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
}

export async function getSubmissionById(id) {
  const cleanId = String(id || "").trim();
  if (!cleanId) return null;

  const collection = await getMongoCollection();
  if (collection) {
    return collection.findOne({ id: cleanId }, { projection: { _id: 0 } });
  }

  const db = await readLocalStore();
  return db.submissions.find((item) => item.id === cleanId) || null;
}

export async function getSubmissionByHash(hash) {
  const cleanHash = String(hash || "").trim().toUpperCase();
  if (!cleanHash) return null;

  const collection = await getMongoCollection();
  if (collection) {
    return collection.findOne(
      { "summary.verificationHash": cleanHash },
      { projection: { _id: 0 } }
    );
  }

  const db = await readLocalStore();
  return (
    db.submissions.find(
      (item) => item.summary?.verificationHash === cleanHash
    ) || null
  );
}

export async function createSubmission(submission) {
  const collection = await getMongoCollection();
  if (collection) {
    await collection.insertOne({ ...submission });
    return submission;
  }

  const db = await readLocalStore();
  db.submissions.unshift(submission);
  await writeLocalStore(db);
  return submission;
}

export async function updateSubmission(id, updater) {
  const cleanId = String(id || "").trim();
  const collection = await getMongoCollection();

  if (collection) {
    const existing = await collection.findOne(
      { id: cleanId },
      { projection: { _id: 0 } }
    );
    if (!existing) return null;
    const updated =
      typeof updater === "function" ? updater(existing) : { ...existing, ...updater };
    await collection.replaceOne({ id: cleanId }, updated);
    return updated;
  }

  const db = await readLocalStore();
  const idx = db.submissions.findIndex((item) => item.id === cleanId);
  if (idx === -1) return null;

  const existing = db.submissions[idx];
  const updated =
    typeof updater === "function" ? updater(existing) : { ...existing, ...updater };
  db.submissions[idx] = updated;
  await writeLocalStore(db);
  return updated;
}
