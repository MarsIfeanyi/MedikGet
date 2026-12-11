import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    rules: {
      // Plain apostrophes/quotes in JSX text render fine; escaping them hurts readability.
      "react/no-unescaped-entities": "off",
      // Flagged by the React Compiler-oriented rules. The localStorage store intentionally
      // hydrates after mount (avoids an SSR mismatch) and a few screens read Date.now()
      // during render. Kept visible as warnings rather than silenced.
      "react-hooks/purity": "warn",
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
