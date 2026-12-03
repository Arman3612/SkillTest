import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "lambda-dist/**",
    ".aws-sam/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
