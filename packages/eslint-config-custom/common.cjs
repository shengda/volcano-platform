module.exports = {
  root: true,
  extends: ["eslint:recommended", "plugin:@typescript-eslint/recommended"],
  parser: "@typescript-eslint/parser",
  ignorePatterns: ["**/generated/**", "**/*.generated.ts"],
  rules: {
    // Unused arguments, variables are forbidden, unless they start with an
    // underscore.
    "@typescript-eslint/no-unused-vars": [
      "error",
      { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
    ],
    // Always use `===` instead of `==`
    eqeqeq: "error",
    // Forbid logging to console in prod. This makes for noisy console output.
    //
    // We should consider
    "no-console": "error"
  },
};
