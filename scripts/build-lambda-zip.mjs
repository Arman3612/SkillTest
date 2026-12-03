import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const standaloneDir = path.join(root, ".next", "standalone");
const staticDir = path.join(root, ".next", "static");
const outDir = path.join(root, "lambda-dist");

if (!fs.existsSync(standaloneDir)) {
  console.error("Missing .next/standalone. Run `npm run build` first.");
  process.exit(1);
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.cpSync(standaloneDir, outDir, { recursive: true });

if (fs.existsSync(staticDir)) {
  fs.cpSync(staticDir, path.join(outDir, ".next", "static"), {
    recursive: true,
  });
}

fs.copyFileSync(path.join(root, "run.sh"), path.join(outDir, "run.sh"));
console.log("Prepared AWS Lambda standalone bundle in ./lambda-dist");
console.log("Zip ./lambda-dist and attach AWS Lambda Web Adapter layer + Handler=run.sh, or deploy via `sam build && sam deploy --guided`.");
