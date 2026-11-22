import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Cloudflare / OpenNext build output:
    ".open-next/**",
    ".worker-next/**",
    ".wrangler/**",
    // Scratch Chrome profile used by the browser automation scripts:
    ".chrome-tmp/**",
  ]),
  {
    // Node tooling under scripts/ is CommonJS and runs outside Next.js.
    files: ["scripts/**/*.{js,mjs}"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
      "@next/next/no-assign-module-variable": "off",
      // Scratch scripts log or swallow caught errors on purpose.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { caughtErrors: "none", varsIgnorePattern: "^_" },
      ],
    },
  },
]);

export default eslintConfig;
