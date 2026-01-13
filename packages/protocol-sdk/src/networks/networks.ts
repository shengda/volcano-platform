import { ChainId } from "../types/ChainId";
import { ETH_MAINNET } from "../assets/ETH_MAINNET";
import { ETH_SEPOLIA } from "../assets/ETH_SEPOLIA";
import { Network } from "./types";
import { ETH_GOERLI } from "../assets/ETH_GOERLI";
import { Address } from "../types/Address";
import { SingletonStore } from "../singletons";
import { SUPPORTED_VIEM_NETWORKS } from "./viem-networks";
import { createPublicClient, http } from "viem";
import { BASE_MAINNET } from "../assets/BASE_MAINNET";
import { ARBITRUM_MAINNET } from "../assets/ARBITRUM_MAINNET";
import { LOG } from "../logs/logger";

const networks: SingletonStore<Network> = {};

export const AUTOMATION_MANAGER_ADDRESS = Address.ofStringOrThrow(
  "0x31a1C4a467a64A4A48c0fF38868DC598B37E8CDe",
);

export const ALL_NETWORKS: Network[] = [
  {
    chainId: ChainId.ETH_MAINNET,
    name: "Ethereum Mainnet",
    endpointUrl: "",
    explorerUrl: "https://etherscan.io/",
    rpcUrl:
      "https://eth-mainnet.g.alchemy.com/v2/78hEnHEY_Cl9UiieOX7Va3So5cv8JGDq",
    logoUrl:
      "https://icons.iconarchive.com/icons/cjdowner/cryptocurrency-flat/512/Ethereum-ETH-icon.png",
    nativeToken: "ETH",
    tokens: ETH_MAINNET,
    deployments: {
      automationManager: Address.ofStringOrThrow(
        "0x56FCC828b9b6D68D9A06f3B7705da8F0e952fb1f",
      ),
      policyManager: Address.ofStringOrThrow(
        "0x0167F6721Db02A8f3e3E71c2FE300F10DDB08036",
      ),
      spending: Address.ofStringOrThrow(
        "0x68fce60b9ed7331f8b4B2336b90D2063550082bE",
      ),
      allowlistPolicy: Address.ofStringOrThrow(
        "0x9fAF225c2faD332225974720deDa90F69f01fd29",
      ),
      swapLimitPolicy: Address.ofStringOrThrow(
        "0x9158f4c7C215bEE1E8A8ab5015733BdD5eE5fA16",
      ),
      multisend: Address.ofStringOrThrow(
        "0xe3BE90c1f2261E9F920cCcc90e03AfF8E88CABCE",
      ),
      balanceTriggerResolver: Address.ofStringOrThrow(
        "0xbb64730Be4d45E19985ea88dD6b2416076107611",
      ),
      exposedTriggerResolver: Address.ofStringOrThrow(
        "0x63bf338064B053EA4082E494Ccc09e005f84642F",
      ),
      gasPriceTriggerResolver: Address.ofStringOrThrow(
        "0xCC947d475d67857d11CA31c222a580a12C0Be056",
      ),
      priceTriggerResolver: Address.ofStringOrThrow(
        "0x1FAC3937d3010c30e9435bCaE2c726c78056e03c",
      ),
      uniswapV2PriceOracle: Address.ofStringOrThrow(
        "0xc72D7C955eB17aE88E7777638FDa796be10BfCdB",
      ),
      uniswapV2Router: Address.ofStringOrThrow(
        "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
      ),
      uniswapV2Factory: Address.ofStringOrThrow(
        "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f",
      ),
      intentActionManager: Address.ofStringOrThrow(
        "0x384aB1800db5Dd41bC7caff57B2566461bE72969",
      ),
      aaveV3Pool: Address.ofStringOrThrow(
        "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2",
      ),
      aaveV3Oracle: Address.ofStringOrThrow(
        "0x54586bE62E3c3580375aE3723C145253060Ca0C2",
      ),
      weth: Address.ofStringOrThrow(
        "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
      ),
      curveLiquidityRemover: Address.ofStringOrThrow(
        "0x2904a532aD314Ba94207A495Ab36300aDDFf8aC9",
      ),
    },
    isSupported: true,
    viemNetwork: SUPPORTED_VIEM_NETWORKS.Ethereum,
  },
  {
    chainId: ChainId.ETH_SEPOLIA,
    name: "Ethereum Sepolia",
    endpointUrl: "",
    rpcUrl:
      "https://eth-sepolia.g.alchemy.com/v2/78hEnHEY_Cl9UiieOX7Va3So5cv8JGDq",
    explorerUrl: "https://sepolia.etherscan.io/",
    logoUrl:
      "https://icons.iconarchive.com/icons/cjdowner/cryptocurrency-flat/512/Ethereum-ETH-icon.png",
    nativeToken: "ETH",
    tokens: ETH_SEPOLIA,
    deployments: {
      automationManager: AUTOMATION_MANAGER_ADDRESS,
      policyManager: Address.ofStringOrThrow(
        "0xB0778CF2659Ee81eedf3873af5Ea8FA7A2073FfB",
      ),
      spending: Address.ofStringOrThrow(
        "0xB4D3804a14Cb72d60d2A26076751C0bAad216450",
      ),
      allowlistPolicy: Address.ofStringOrThrow(
        "0x9e2FEf82aFf3f0D0a2985765c8cb09f9B5447EBb",
      ),
      swapLimitPolicy: Address.ofStringOrThrow(
        "0xA897b0CB94E9E55D7F967a397e1B7894C2efC34d",
      ),
      multisend: Address.ofStringOrThrow(
        "0xB3cBCe9D143CD15a9257753D9E6F4e43922C2c12",
      ),
      balanceTriggerResolver: Address.ofStringOrThrow(
        "0x78F20a63AeE92e22c2C5B91F45C0cd197ec43870",
      ),
      gasPriceTriggerResolver: Address.ofStringOrThrow(
        "0x1aD7A1B1d7D31984a2aff1EC5164a7105302a5Fe",
      ),
      priceTriggerResolver: Address.ofStringOrThrow(
        "0x01603C9b7966993b74e06B29E9Dc94ADb8B72d8F",
      ),
      multisendGenerator: Address.ofStringOrThrow(
        "0xa5612c9a6380C7fb56ab5a73AEc920E91B7913F5",
      ),
      exposedTriggerResolver: Address.ofStringOrThrow(
        "0xCd9bBcE342ba126899467e282Dd4687D19ff3B93",
      ),
      uniswapV2PriceOracle: Address.ofStringOrThrow(
        "0xaaf77A2de52FC4aeE0236B5C9AED7292356fD8d8",
      ),
      uniswapV2SwapGenerator: Address.ofStringOrThrow(
        "0x2c23F6e4F03A8d4314F7A7353CB66bE76c9fF3F1",
      ),
      uniswapV2Router: Address.ofStringOrThrow(
        "0x5531f36574622daa8e8AE2d52CC207C41CBc20DA",
      ),
      intentActionManager: Address.ofStringOrThrow(
        "0x37BD958EDDE1Dcb2f847E58dAE116875Ed5C2a17",
      ),
      uniswapLiquidityRemover: Address.ofStringOrThrow(
        "0xe939E4713Ba0DA15bEEbF4D00794653142125449",
      ),
      uniswapV2Factory: Address.ofStringOrThrow(
        "0xc9f18c25Cfca2975d6eD18Fc63962EBd1083e978",
      ),
      sushiSwapRouter: Address.ofStringOrThrow(
        "0xeaBcE3E74EF41FB40024a21Cc2ee2F5dDc615791",
      ),
      sushiSwapFactory: Address.ofStringOrThrow(
        "0x734583f62Bb6ACe3c9bA9bd5A53143CA2Ce8C55A",
      ),
      aaveV3Pool: Address.ofStringOrThrow(
        "0x6Ae43d3271ff6888e7Fc43Fd7321a503ff738951",
      ),
      aaveV3Oracle: Address.ofStringOrThrow(
        "0x2da88497588bf89281816106C7259e31AF45a663",
      ),
      weth: Address.ofStringOrThrow(
        "0x7b79995e5f793a07bc00c21412e50ecae098e7f9",
      ),
    },
    isSupported: true,
    viemNetwork: SUPPORTED_VIEM_NETWORKS.Sepolia,
  },
  {
    chainId: ChainId.ETH_GOERLI,
    name: "Ethereum Goerli",
    endpointUrl: "",
    explorerUrl: "https://sepolia.etherscan.io/",
    logoUrl:
      "https://icons.iconarchive.com/icons/cjdowner/cryptocurrency-flat/512/Ethereum-ETH-icon.png",
    nativeToken: "ETH",
    tokens: ETH_GOERLI,
    deployments: {},
    isSupported: false,
    viemNetwork: SUPPORTED_VIEM_NETWORKS.Goerli,
  },
  {
    chainId: ChainId.BASE_MAINNET,
    name: "Base Mainnet",
    endpointUrl: "",
    explorerUrl: "https://basescan.org/",
    logoUrl:
      "https://assets.coingecko.com/asset_platforms/images/131/small/base-network.png",
    nativeToken: "ETH",
    tokens: BASE_MAINNET,
    deployments: {
      automationManager: AUTOMATION_MANAGER_ADDRESS,
      policyManager: Address.ofStringOrThrow(
        "0xB0778CF2659Ee81eedf3873af5Ea8FA7A2073FfB",
      ),
      spending: Address.ofStringOrThrow(
        "0xB4D3804a14Cb72d60d2A26076751C0bAad216450",
      ),
      allowlistPolicy: Address.ofStringOrThrow(
        "0x9e2FEf82aFf3f0D0a2985765c8cb09f9B5447EBb",
      ),
      swapLimitPolicy: Address.ofStringOrThrow(
        "0xA897b0CB94E9E55D7F967a397e1B7894C2efC34d",
      ),
      exposedTriggerResolver: Address.ofStringOrThrow(
        "0xEE011d6Ff1A8bEA0B0859E5D04C3d1260097C759",
      ),
      multisend: Address.ofStringOrThrow(
        "0x4aB6C5d25657923Eb4Df99015E24C36baA2481bE",
      ),
      balanceTriggerResolver: Address.ofStringOrThrow(
        "0x89406C2a5194309f757B9f617536a506329DFdAc",
      ),
      gasPriceTriggerResolver: Address.ofStringOrThrow(
        "0xba147C13e6052594ACB87664c479661516e83DDd",
      ),
      priceTriggerResolver: Address.ofStringOrThrow(
        "0x80c730bc79B81D70F4AE5FCFee460082976E1e1A",
      ),
      uniswapV2PriceOracle: Address.ofStringOrThrow(
        "0x67d9E95fB01884Fdbda454a5c7C8b93a3AF1640C",
      ),
      uniswapV2Router: Address.ofStringOrThrow(
        "0x4752ba5dbc23f44d87826276bf6fd6b1c372ad24",
      ),
      uniswapV2Factory: Address.ofStringOrThrow(
        "0x8909Dc15e40173Ff4699343b6eB8132c65e18eC6",
      ),
      sushiSwapFactory: Address.ofStringOrThrow(
        "0x734583f62Bb6ACe3c9bA9bd5A53143CA2Ce8C55A",
      ),
      intentActionManager: Address.ofStringOrThrow(
        "0x37BD958EDDE1Dcb2f847E58dAE116875Ed5C2a17",
      ),
      curveLiquidityRemover: Address.ofStringOrThrow(
        "0x3FfD39E83B301311Ab6493d9e97fb3492fa086a1",
      ),
      uniswapLiquidityRemover: Address.ofStringOrThrow(
        "0xCdFFdE1b7f2dfCfF8b6f4adDFf19acB7021C0561",
      ),
      aaveV3Pool: Address.ofStringOrThrow(
        "0xA238Dd80C259a72e81d7e4664a9801593F98d1c5",
      ),
      weth: Address.ofStringOrThrow(
        "0x4200000000000000000000000000000000000006",
      ),
      aaveV3Oracle: Address.ofStringOrThrow(
        "0x2Cc0Fc26eD4563A5ce5e8bdcfe1A2878676Ae156",
      ),
    },
    isSupported: true,
    viemNetwork: SUPPORTED_VIEM_NETWORKS.Base,
  },
  {
    chainId: ChainId.ARBITRUM_MAINNET,
    name: "Arbitrum Mainnet",
    endpointUrl: "",
    explorerUrl: "https://arbiscan.io/",
    logoUrl: "https://cryptologos.cc/logos/arbitrum-arb-logo.png?v=035",
    nativeToken: "ETH",
    tokens: ARBITRUM_MAINNET,
    deployments: {
      automationManager: AUTOMATION_MANAGER_ADDRESS,
      policyManager: Address.ofStringOrThrow(
        "0xB0778CF2659Ee81eedf3873af5Ea8FA7A2073FfB",
      ),
      spending: Address.ofStringOrThrow(
        "0xB4D3804a14Cb72d60d2A26076751C0bAad216450",
      ),
      allowlistPolicy: Address.ofStringOrThrow(
        "0x9e2FEf82aFf3f0D0a2985765c8cb09f9B5447EBb",
      ),
      swapLimitPolicy: Address.ofStringOrThrow(
        "0xA897b0CB94E9E55D7F967a397e1B7894C2efC34d",
      ),
      exposedTriggerResolver: Address.ofStringOrThrow(
        "0xdc83b84dD2E3c02f1aB1D94699193e71EE222F87",
      ),
      multisend: Address.ofStringOrThrow(
        "0x6F6031ebd645a36e201FAC6B82B8E3c6F13464a8",
      ),
      balanceTriggerResolver: Address.ofStringOrThrow(
        "0x53CB0A68D0B13Ce52459123dEd652e60D820Ac68",
      ),
      gasPriceTriggerResolver: Address.ofStringOrThrow(
        "0x45785aee287Fec7d6e7aFb59DcCf99aC4F02A974",
      ),
      priceTriggerResolver: Address.ofStringOrThrow(
        "0x8fD0A6ffAeB6692e562EA2B1278B164e00B2fbaC",
      ),
      uniswapV2PriceOracle: Address.ofStringOrThrow(
        "0x3F0229f647454601C0f4df83FF12eE2cac6D8c88",
      ),
      uniswapV2Router: Address.ofStringOrThrow(
        "0x4752ba5dbc23f44d87826276bf6fd6b1c372ad24",
      ),
      uniswapV2Factory: Address.ofStringOrThrow(
        "0xf1D7CC64Fb4452F05c498126312eBE29f30Fbcf9",
      ),
      sushiSwapFactory: Address.ofStringOrThrow(
        "0x8A21F6768C1f8075791D08546Dadf6daA0bE820c",
      ),
      intentActionManager: Address.ofStringOrThrow(
        "0x37BD958EDDE1Dcb2f847E58dAE116875Ed5C2a17",
      ),
      curveLiquidityRemover: Address.ofStringOrThrow(
        "0x7f7aA7DA80A6B7bBd2b2518b9FB7F43855E6104d",
      ),
      uniswapLiquidityRemover: Address.ofStringOrThrow(
        "0xf059A9707CB60011F501C681875e262960411926",
      ),
      aaveV3Pool: Address.ofStringOrThrow(
        "0x794a61358D6845594F94dc1DB02A252b5b4814aD",
      ),
      aaveV3Oracle: Address.ofStringOrThrow(
        "0xb56c2F0B653B2e0b10C9b928C8580Ac5Df02C7C7",
      ),
      weth: Address.ofStringOrThrow(
        "0x82af49447d8a07e3bd95bd0d56f35241523fbab1",
      ),
    },
    isSupported: true,
    viemNetwork: SUPPORTED_VIEM_NETWORKS["Arbitrum One"],
  },
];

export const SUPPORTED_NETWORKS: ReadonlyArray<Network> = ALL_NETWORKS.filter(
  (network) => network.isSupported,
);

// Dynamically add a network. Mainly used for test purpose.
export const addNetwork = (network: Network) => {
  networks[network.chainId.toString()] = network;
};

export const getNetworkByChainId = (chainId: ChainId): Network | undefined => {
  // First check the network store. Mainly used for test purpose.
  const network = networks[chainId.toString()];
  if (network) return network;
  return ALL_NETWORKS.find((network) => network.chainId === chainId);
};

export const getViemClientByChainId = (chainId: ChainId, url?: string) => {
  const network = getNetworkByChainId(chainId);
  if (!network) {
    throw new Error(`Network not found for chainId: ${chainId}`);
  }
  LOG.info(`Creating viem client for chainId: ${chainId} with url: ${url}!`);
  return createPublicClient({
    transport: http(url ?? network.rpcUrl),
    chain: network.viemNetwork,
  });
};

export const AUTOMATION_MANAGER_FUNCTION_HASH =
  "QmckhApLBaKSkgS63QfkPpvG6Q7z1w79rZzLLBBTo54hEg";

export const ZERO_EX_PROXY = Address.ofStringOrThrow(
  "0xdef1c0ded9bec7f1a1670819833240f027b25eff",
);

export const GELATO_FEE_COLECTOR = "0x3AC05161b76a35c1c28dC99Aa01BEd7B24cEA3bf";

export const IMPLEMENTATION_SLOT =
  "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";
