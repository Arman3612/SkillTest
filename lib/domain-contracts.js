export const TRACKS = Object.freeze({
  FULLSTACK: "FULLSTACK",
  FRONTEND: "FRONTEND",
  BACKEND: "BACKEND",
  AI_ML: "AI_ML",
  SYSTEMS: "SYSTEMS",
});

export const TRACK_LABELS = Object.freeze({
  FULLSTACK: "Full-Stack Web",
  FRONTEND: "Frontend & UI",
  BACKEND: "Backend & APIs",
  AI_ML: "AI / ML Engineering",
  SYSTEMS: "Systems & Cloud",
});

export const SUBMISSION_SOURCES = Object.freeze({
  GITHUB: "GITHUB",
  SNIPPET: "SNIPPET",
});

export const DEFENSE_STATUSES = Object.freeze({
  IN_DEFENSE: "IN_DEFENSE",
  COMPLETED: "COMPLETED",
  FLAGGED: "FLAGGED",
});

export const REVIEW_DECISIONS = Object.freeze({
  PENDING: "PENDING",
  VERIFIED: "VERIFIED",
  FOLLOW_UP: "FOLLOW_UP",
  REJECTED: "REJECTED",
});

export const RISK_LEVELS = Object.freeze({
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
});

export const DIFFICULTY_LEVELS = Object.freeze({
  FOUNDATIONAL: "FOUNDATIONAL",
  INTERMEDIATE: "INTERMEDIATE",
  DEEP_DIVE: "DEEP_DIVE",
});

export const DEFAULT_QUESTION_COUNT = 3;
export const MAX_QUESTION_COUNT = 5;

export function isAllowedValue(value, allowedEnum) {
  return Object.values(allowedEnum).includes(value);
}

export function normalizeTrack(track) {
  const candidate = String(track || TRACKS.FULLSTACK).trim().toUpperCase();
  return isAllowedValue(candidate, TRACKS) ? candidate : TRACKS.FULLSTACK;
}

export function normalizeReviewDecision(decision) {
  const candidate = String(decision || "").trim().toUpperCase();
  return isAllowedValue(candidate, REVIEW_DECISIONS) ? candidate : null;
}
