import { describe, expect, it } from "vitest";
import { parseGithubRepoUrl } from "./github-fetcher.js";

describe("github-fetcher.js", () => {
  it("normalizes standard GitHub repo URLs including .git suffix", () => {
    const parsed = parseGithubRepoUrl(
      "https://github.com/khushnudimumtazlpu/beat-the-mess-rush.git"
    );
    expect(parsed).toEqual({
      owner: "khushnudimumtazlpu",
      repo: "beat-the-mess-rush",
      normalizedUrl: "https://github.com/khushnudimumtazlpu/beat-the-mess-rush",
    });
  });

  it("rejects non-GitHub hosts and incomplete URLs", () => {
    expect(() => parseGithubRepoUrl("https://gitlab.com/a/b")).toThrow(
      /github\.com/i
    );
    expect(() => parseGithubRepoUrl("https://github.com/only-owner")).toThrow(
      /owner and repository/i
    );
    expect(() => parseGithubRepoUrl("not-a-url")).toThrow(/valid GitHub/i);
  });
});
