import nextPlugin from "@next/eslint-plugin-next"
import prettierConfig from "eslint-config-prettier"
import importPlugin from "eslint-plugin-import"
import prettierPlugin from "eslint-plugin-prettier"
import tseslint from "typescript-eslint"

export default tseslint.config(
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      "node_modules/**",
      "src/app/(payload)/api/**/*.ts",
      "src/app/(payload)/layout.tsx",
      "src/app/(payload)/admin/importMap.js",
    ],
  },
  {
    files: ["**/*.{js,mjs,cjs,ts,jsx,tsx}"],
    plugins: {
      "@next/next": nextPlugin,
      import: importPlugin,
      prettier: prettierPlugin,
      "@typescript-eslint": tseslint.plugin, // <-- Guaranteed to resolve correctly
    },
    languageOptions: {
      parser: tseslint.parser, // <-- Guaranteed to resolve correctly
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    rules: {
      // --- Unpack Next.js Rules Natively ---
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,

      // --- Prettier ---
      "prettier/prettier": ["error", { singleQuote: false }],
      quotes: ["error", "double", { avoidEscape: true }],

      // --- TypeScript ---
      "@typescript-eslint/ban-ts-comment": "warn",
      "@typescript-eslint/no-empty-object-type": "warn",
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          vars: "all",
          args: "after-used",
          ignoreRestSiblings: false,
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^(_|ignore)",
        },
      ],

      // --- Import Ordering ---
      "import/order": [
        "error",
        {
          groups: ["builtin", "external", "internal", "parent", "sibling", "index", "type"],
          "newlines-between": "always",
          alphabetize: {
            order: "asc",
            caseInsensitive: true,
          },
        },
      ],
    },
  },
  prettierConfig,
)
