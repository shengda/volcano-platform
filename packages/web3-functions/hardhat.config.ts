import { globSync } from "glob";
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "hardhat-contract-sizer";
import "hardhat-deploy";
import "hardhat-gas-reporter";
import "hardhat-tracer";
import "@gelatonetwork/web3-functions-sdk/hardhat-plugin";
import dotenv from "dotenv";
import * as fs from "fs";

dotenv.config({ path: __dirname + `.env` });

const accounts = process.env.DEPLOYER_KEY
  ? [`0x${process.env.DEPLOYER_KEY}`]
  : undefined;

const runs = 50_000;
const HARDHAT_CONFIG: HardhatUserConfig = {
  // Gelato plugin
  w3f: {
    rootDir: "./web3-functions",
    debug: false,
    networks: ["sepolia"], // add more networks to inject into multiChainProvider
  },

  solidity: {
    compilers: [
      {
        version: "0.8.20",
        settings: {
          optimizer: {
            enabled: true,
            runs,
          },
        },
      },
    ],
  },
  gasReporter: {
    enabled: true,
  },
  defaultNetwork: "hardhat",
  networks: {
    // Prod
    mainnet: {
      url: `${process.env.ETH_MAINNET_RPC}`,
      accounts,
      chainId: 1,
      saveDeployments: true,
    },
    base: {
      url: `${process.env.BASE_RPC}`,
      accounts,
      chainId: 8453,
      saveDeployments: true,
    },
    arbitrum: {
      url: `${process.env.ARBITRUM_RPC}`,
      accounts,
      chainId: 42161,
      saveDeployments: true,
    },

    // Test
    hardhat: {
      forking: {
        // eslint-disable-next-line
        enabled: true,
        blockNumber: 20871921,
        url: "https://eth-mainnet.g.alchemy.com/v2/f7A9FRyuyjbaISIMER8bFHEO7dxRnCAN",
      },
      chainId: 31337,
      saveDeployments: true,
    },
    localhost: {
      url: "http://127.0.0.1:8545/",
      chainId: 31337,
      saveDeployments: true,
    },
    sepolia: {
      url: `https://eth-sepolia.g.alchemy.com/v2/${process.env.ALCHEMY_ID}`,
      accounts,
      chainId: 11155111,
      saveDeployments: true,
    },
  },

  namedAccounts: {
    deployer: {
      default: 0,
    },
    weth: {
      sepolia: "0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14",
      hardhat: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
      mainnet: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
    },
  },
};

const CONTRACT_SRCS = globSync("../solidity/contracts/**/*.sol").map((c) =>
  c.replace("../solidity", "@fountain/solidity"),
);
console.log("CONTRACT_SRCS", CONTRACT_SRCS);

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
