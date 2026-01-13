import "@nomicfoundation/hardhat-ethers";
import "@nomicfoundation/hardhat-toolbox";
import "@openzeppelin/hardhat-upgrades";
import * as fs from "fs";
import { globSync } from "glob";
import "hardhat-dependency-compiler";
import { HardhatUserConfig } from "hardhat/types";
import "json-bigint-patch";

const HARDHAT_CONFIG = {
  solidity: {
    compilers: [
      {
        version: "0.8.20",
        settings: {
          optimizer: {
            enabled: true,
            runs: 50_000,
          },
        },
      },
    ],
  },
  paths: {
    tests: "./test/hardhat",
  },
  mocha: {
    parallel: false,
  },
} as const satisfies HardhatUserConfig;

const CONTRACT_SRCS = globSync("../solidity/contracts/**/*.sol").map((c) =>
  c.replace("../solidity", "@fountain/solidity"),
);

// hardhat-dependency-compiler needs the `./contracts` directory to be here,
// even if there isn't anything in it...
const CONTRACTS_DIR = "./contracts";
if (!fs.existsSync(CONTRACTS_DIR)) {
  fs.mkdirSync(CONTRACTS_DIR);
}

const DEPENDENCY_COMPILER_CONFIG = {
  dependencyCompiler: {
    paths: CONTRACT_SRCS,
  },
};

export default {
  ...HARDHAT_CONFIG,
  ...DEPENDENCY_COMPILER_CONFIG,
};
