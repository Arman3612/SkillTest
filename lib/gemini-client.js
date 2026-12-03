import { GoogleGenAI } from "@google/genai";
import { DomainError } from "./api-response.js";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODELS = ["gemini-3.8-flash", "gemini-4-carbon"];

let cachedClient = null;
let cachedApiKey = null;

export function getGeminiConfigStatus() {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  return {
    configured: Boolean(apiKey),
    model,
  };
}

export function getGeminiClient() {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    throw new DomainError(
      "GEMINI_API_KEY is not configured. Add it in .env.local or enable Demo Simulation mode.",
      "GEMINI_API_KEY_MISSING",
      503
    );
  }

  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey, timeout: 15000, maxRetries: 0 });
    cachedApiKey = apiKey;
  }

  return cachedClient;
}

export function extractJsonFromModelText(rawText) {
  const text = String(rawText || "").trim();
  if (!text) {
    throw new DomainError(
      "Gemini returned an empty response.",
      "GEMINI_EMPTY_RESPONSE",
      502
    );
  }

  try {
    return JSON.parse(text);
  } catch {
    const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fencedMatch?.[1]) {
      try {
        return JSON.parse(fencedMatch[1]);
      } catch {
        // fall through to brace scan
      }
    }

    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(text.slice(firstBrace, lastBrace + 1));
      } catch {
        // fall through
      }
    }

    throw new DomainError(
      "Unable to parse structured JSON output from Gemini.",
      "GEMINI_INVALID_JSON",
      502
    );
  }
}

function isTransientCapacityError(error) {
  const status = error?.status ?? error?.statusCode;
  return status === 503 || status === 429 || status === 502;
}

export async function runStructuredInteraction({
  systemInstruction,
  input,
  previousInteractionId = null,
  model = process.env.GEMINI_MODEL || DEFAULT_MODEL,
}) {
  const client = getGeminiClient();
  const candidateModels = Array.from(
    new Set([model, ...FALLBACK_MODELS])
  );

  let lastError = null;

  for (const candidateModel of candidateModels) {
    const payload = {
      model: candidateModel,
      system_instruction: `${systemInstruction}\n\nIMPORTANT: Respond with valid JSON only. Do not include markdown fences or extra prose outside the JSON object.`,
      input,
    };

    if (previousInteractionId && candidateModel === model) {
      payload.previous_interaction_id = previousInteractionId;
    }

    try {
      const interaction = await client.interactions.create(payload);
      const parsed = extractJsonFromModelText(interaction.output_text);

      return {
        interactionId: interaction.id || null,
        model: candidateModel,
        data: parsed,
        usage: interaction.usage || null,
      };
    } catch (error) {
      lastError = error;
      if (!isTransientCapacityError(error)) {
        break;
      }
    }
  }

  const status = lastError?.status ?? lastError?.statusCode ?? 502;
  if (status === 401 || status === 403) {
    throw new DomainError(
      "Gemini API key was rejected. Check GEMINI_API_KEY in .env.local.",
      "GEMINI_AUTH_ERROR",
      401
    );
  }

  throw new DomainError(
    lastError?.message || "Gemini API request failed across primary and fallback models.",
    "GEMINI_UPSTREAM_ERROR",
    status >= 400 && status <= 599 ? status : 502
  );
}
