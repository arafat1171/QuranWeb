import type { Linter } from "eslint";
import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  {
    ignores: [".next/**", "node_modules/**"]
  },
  ...nextVitals
] satisfies Linter.Config[];

export default config;
