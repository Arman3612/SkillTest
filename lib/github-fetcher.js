import { DomainError } from "./api-response.js";

const IGNORED_PATH_SEGMENTS = [
  "node_modules/",
  ".git/",
  ".next/",
  "dist/",
  "build/",
  "coverage/",
  "__pycache__/",
  "venv/",
  ".venv/",
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
];

const PREFERRED_EXTENSIONS = new Set([
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".py",
  ".go",
  ".rs",
  ".java",
  ".mjs",
  ".cjs",
  ".sql",
  ".yaml",
  ".yml",
  ".json",
  ".md",
]);

function getExtension(filePath) {
  const idx = filePath.lastIndexOf(".");
  return idx === -1 ? "" : filePath.slice(idx).toLowerCase();
}

function scoreFilePriority(filePath) {
  const lower = filePath.toLowerCase();
  if (lower === "readme.md" || lower === "package.json") return 100;
  if (lower.includes("route.") || lower.includes("/api/")) return 95;
  if (lower.includes("features/") || lower.includes("modules/")) return 90;
  if (lower.includes("lib/") || lower.includes("services/")) return 85;
  if (lower.includes("app/") || lower.includes("src/")) return 80;
  if (lower.endsWith(".test.js") || lower.endsWith(".spec.ts")) return 35;
  return 50;
}

export function parseGithubRepoUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new DomainError(
      "Please provide a valid GitHub repository URL (e.g. https://github.com/owner/repo).",
      "INVALID_GITHUB_URL",
      400
    );
  }

  if (parsed.hostname !== "github.com" && parsed.hostname !== "www.github.com") {
    throw new DomainError(
      "Repository URL must point to github.com.",
      "UNSUPPORTED_REPO_HOST",
      400
    );
  }

  const segments = parsed.pathname
    .replace(/\.git$/i, "")
    .split("/")
    .filter(Boolean);

  if (segments.length < 2) {
    throw new DomainError(
      "GitHub URL must include both owner and repository name.",
      "INCOMPLETE_GITHUB_URL",
      400
    );
  }

  return {
    owner: segments[0],
    repo: segments[1],
    normalizedUrl: `https://github.com/${segments[0]}/${segments[1]}`,
  };
}

function buildGithubHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "SkillTrace-HackDays-LPU",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export async function fetchGithubRepoContext(repoUrl) {
  const { owner, repo, normalizedUrl } = parseGithubRepoUrl(repoUrl);
  const headers = buildGithubHeaders();

  const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers,
    signal: AbortSignal.timeout(8000),
  });

  if (!repoRes.ok) {
    if (repoRes.status === 404) {
      throw new DomainError(
        `Public repository ${owner}/${repo} was not found on GitHub.`,
        "GITHUB_REPO_NOT_FOUND",
        404
      );
    }
    throw new DomainError(
      `GitHub API returned status ${repoRes.status}. You can paste code directly as an alternative.`,
      "GITHUB_API_ERROR",
      502
    );
  }

  const repoMeta = await repoRes.json();
  const defaultBranch = repoMeta.default_branch || "main";

  const treeRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(defaultBranch)}?recursive=1`,
    { headers, signal: AbortSignal.timeout(8000) }
  );

  if (!treeRes.ok) {
    throw new DomainError(
      "Unable to inspect repository file tree from GitHub.",
      "GITHUB_TREE_ERROR",
      502
    );
  }

  const treePayload = await treeRes.json();
  const blobs = (treePayload.tree || [])
    .filter((entry) => entry.type === "blob" && entry.path)
    .filter(
      (entry) =>
        !IGNORED_PATH_SEGMENTS.some((ignored) => entry.path.includes(ignored))
    )
    .filter((entry) => PREFERRED_EXTENSIONS.has(getExtension(entry.path)))
    .filter((entry) => (entry.size ?? 0) <= 60000);

  const rankedFiles = [...blobs]
    .sort((a, b) => scoreFilePriority(b.path) - scoreFilePriority(a.path))
    .slice(0, 8);

  const selectedFiles = [];
  let totalChars = 0;
  const MAX_TOTAL_CHARS = 28000;

  await Promise.all(
    rankedFiles.map(async (entry) => {
      const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(defaultBranch)}/${entry.path}`;
      try {
        const res = await fetch(rawUrl, {
          headers: { "User-Agent": "SkillTrace-HackDays-LPU" },
          signal: AbortSignal.timeout(6000),
        });
        if (!res.ok) return;
        const text = await res.text();
        if (totalChars >= MAX_TOTAL_CHARS) return;
        const sliced = text.slice(0, 4500);
        totalChars += sliced.length;
        selectedFiles.push({
          path: entry.path,
          content: sliced,
          truncated: text.length > 4500,
        });
      } catch {
        // Ignore individual file timeout so partial repo context still succeeds
      }
    })
  );

  if (selectedFiles.length === 0) {
    throw new DomainError(
      "No readable source files were found in this repository. Try pasting key code files directly.",
      "EMPTY_REPO_CONTEXT",
      422
    );
  }

  return {
    repoTitle: `${owner}/${repo}`,
    repoUrl: normalizedUrl,
    defaultBranch,
    description: repoMeta.description || "",
    primaryLanguage: repoMeta.language || "Mixed",
    stars: repoMeta.stargazers_count || 0,
    fileTreeSample: blobs.slice(0, 45).map((b) => b.path),
    files: selectedFiles,
  };
}
