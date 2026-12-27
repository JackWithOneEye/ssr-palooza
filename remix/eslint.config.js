import js from "@eslint/js";
import eslintReact from "@eslint-react/eslint-plugin";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import { createNodeResolver, flatConfigs as importX } from "eslint-plugin-import-x";
import jsxA11y from "eslint-plugin-jsx-a11y-x";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  { ignores: ["node_modules", "build", ".react-router"] },
  js.configs.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.commonjs } } },
  { files: ["server.js", "*.config.{js,ts}"], languageOptions: { globals: globals.node } },

  // React
  {
    files: ["**/*.{js,jsx}"],
    extends: [eslintReact.configs.recommended],
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended, jsxA11y.configs.recommended],
  },

  // Typescript
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      tseslint.configs.recommended,
      eslintReact.configs["recommended-typescript"],
      importX.recommended,
      importX.typescript,
    ],
    settings: {
      "import-x/resolver-next": [createTypeScriptImportResolver({ alwaysTryTypes: true }), createNodeResolver()],
    },
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    // eslint-plugin-react-hooks reports these already.
    rules: Object.fromEntries(
      [
        "error-boundaries",
        "exhaustive-deps",
        "purity",
        "rules-of-hooks",
        "set-state-in-effect",
        "set-state-in-render",
        "static-components",
        "unsupported-syntax",
        "use-memo",
      ].map((rule) => [`@eslint-react/${rule}`, "off"])
    ),
  }
);
