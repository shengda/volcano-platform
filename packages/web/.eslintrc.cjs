module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    "@fountain/eslint-config-custom/common.cjs",
    "plugin:react-hooks/recommended",
  ],
  ignorePatterns: ["dist"],
  plugins: ["react-refresh"],
  rules: {
    "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    "no-console": ["error", { allow: ["error", "warn"] }],
    "react-refresh/only-export-components": [
      "warn",
      { allowConstantExport: true },
    ],
  },
};
