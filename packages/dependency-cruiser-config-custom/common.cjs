module.exports = {
  options: {
    doNotFollow: "viem",
  },
  forbidden: [
    {
      name: "not-to-test",
      comment: "Production code is not allowed to depend on test code.",
      severity: "error",
      from: {
        pathNot: [
          ".*/?solidity/.*",
          "^src/.*.test.tsx?$",
          "^test/.*",
          ".*/test/.*",
          ".*/tests/.*",
          ".*/testing/.*",
        ],
      },
      to: {
        path: [
          "^src/.*.test.tsx?$",
          "^test/.*",
          ".*/test/.*",
          ".*/tests/.*",
          ".*/testing/.*",
        ],
      },
    },
  ],
};
