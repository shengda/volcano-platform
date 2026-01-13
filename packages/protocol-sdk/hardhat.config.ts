import { globSync } from "glob";
import dotenv from "dotenv";
import "hardhat-dependency-compiler";
import "@openzeppelin/hardhat-upgrades";
import "hardhat-tracer";
import "@nomicfoundation/hardhat-toolbox";
import "@nomicfoundation/hardhat-ethers";
import { HardhatUserConfig } from "hardhat/types";
import * as fs from "fs";

dotenv.config({ path: `.env` });

const accounts = process.env.DEPLOYER_KEY
  ? [`0x${process.env.DEPLOYER_KEY}`]
  : undefined;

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
  defaultNetwork: "hardhat",
  networks: {
    mainnet: {
      url: `${process.env.ETH_MAINNET_RPC}`,
      accounts,
      chainId: 1,
    },
    hardhat: {
      forking: {
        // eslint-disable-next-line
        enabled: true,
        blockNumber: 20871921,
        url: "https://eth-mainnet.g.alchemy.com/v2/f7A9FRyuyjbaISIMER8bFHEO7dxRnCAN",
      },
      chainId: 31337,
    },
    sepolia: {
      url: `https://eth-sepolia.g.alchemy.com/v2/${process.env.ALCHEMY_ID}`,
      accounts: accounts ?? {
        mnemonic: `${process.env.MNENOMIC}`,
        initialIndex: 0,
        count: 10,
      },
      // gasPrice: 500000000000,  // 100 gwei
      gas: 6700000,
      chainId: 11155111,
    },
    base: {
      url: `${process.env.BASE_RPC}`,
      accounts: accounts ?? {
        mnemonic: `${process.env.MNENOMIC}`,
        initialIndex: 0,
        count: 10,
      },
      chainId: 8453,
    },
    arbitrum: {
      url: `${process.env.ARBITRUM_RPC}`,
      accounts: accounts ?? {
        mnemonic: `${process.env.MNENOMIC}`,
        initialIndex: 0,
        count: 10,
      },
      chainId: 42161,
    },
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
