import { Arrays } from "@fountain/common/src/Arrays";
import {
  NO_SAFE_AT_ADDRESS,
  SafeCache,
  setAdapter,
  setContractAddress,
  setProvider,
} from "@fountain/protocol-sdk";
import { ETH_GOERLI } from "@fountain/protocol-sdk/src/assets/ETH_GOERLI";
import { Network, addNetwork } from "@fountain/protocol-sdk/src/networks";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";
import { setContractNetworks } from "@fountain/protocol-sdk/src/singletons/contract_networks";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TestCounter, TestERC20 } from "@fountain/solidity";
import {
  ContractContext,
  deployContracts,
  deployCounterContract,
  deployErc20Contract,
  deploySafeWallet,
} from "@fountain/solidity/test/utils/deploy";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import assert from "assert";
import { HDNodeWallet, NonceManager, Wallet, parseEther } from "ethers";
import { ethers } from "hardhat";

export type TestApiContext = Readonly<{
  provider: HardhatEthersProvider;
  chainId: ChainId;
  owners: readonly [HDNodeWallet, ...HDNodeWallet[]];
  executor: NonceManager;
  typedSafe: TypedSafe;
  contracts: ContractContext;
  testToken: TestERC20;
  counterSmartContract: TestCounter;
}>;

export const setupTestContext = async ({
  ownersCount,
  threshold,
}: Readonly<{
  ownersCount: number;
  threshold: number;
}>): Promise<TestApiContext> => {
  const provider = ethers.provider;
  provider.send("hardhat_reset", [
    {
      forking: {
        enabled: true,
        jsonRpcUrl:
          "https://mainnet.infura.io/v3/b65ba4f25f354bbb86e6bc123ac188ea",
        blockNumber: 19000000,
      },
      chainId: 31337,
    },
  ]);
  const network = await provider.getNetwork();
  const chainId = ChainId.ofIntOrThrow(network.chainId);
  setProvider(chainId, provider);
  addNetwork({
    chainId,
    name: network.name,
    endpointUrl: "",
    explorerUrl: "",
    logoUrl: "",
    nativeToken: "ETH",
    tokens: ETH_GOERLI,
    deployments: {},
    isSupported: true,
  } as Network);

  const owners = Array.from({ length: ownersCount }, () =>
    Wallet.createRandom(provider),
  );
  assert(Arrays.isNonEmpty(owners));
  if (!owners[0]) throw new Error("Owner count must be at least 1");
  if (threshold < 1) throw new Error("Threshold must be at least 1");
  setAdapter(chainId, owners[0]);

  await Promise.all(
    owners.map((owner) => {
      return provider.send("hardhat_setBalance", [
        owner.address,
        "0x" + parseEther("100").toString(16),
      ]);
    }),
  );

  const executor = new NonceManager(owners[0]);
  const contracts = await deployContracts();

  const safe = await deploySafeWallet(
    contracts.safeProxyFactory,
    contracts.safeSingleton,
    owners.map((x) => x.address),
    threshold,
    executor,
    contracts.policyManager,
  );

  await provider.send("hardhat_setBalance", [
    await safe.getAddress(),
    "0x" + parseEther("10").toString(16),
  ]);

  setContractAddress(
    chainId,
    "policyManager",
    Address.ofStringOrThrow(await contracts.policyManager.getAddress()),
  );
  setContractAddress(
    chainId,
    "spending",
    Address.ofStringOrThrow(await contracts.spendingLimitPolicy.getAddress()),
  );
  setContractAddress(
    chainId,
    "swapLimitPolicy",
    Address.ofStringOrThrow(await contracts.swapLimitPolicy.getAddress()),
  );
  setContractAddress(
    chainId,
    "balanceTriggerResolver",
    Address.ofStringOrThrow(
      await contracts.balanceTriggerResolver.getAddress(),
    ),
  );
  setContractAddress(
    chainId,
    "automationManager",
    Address.ofStringOrThrow(await contracts.automationManager.getAddress()),
  );
  setContractAddress(
    chainId,
    "allowlistPolicy",
    Address.ofStringOrThrow(await contracts.allowlistPolicy.getAddress()),
  );

  setContractNetworks({
    [String(chainId)]: {
      multiSendAddress: "0xA238CBeb142c10Ef7Ad8442C6D1f9E89e07e7761",
      safeSingletonAddress: "0xd9Db270c1B5E3Bd161E8c8503c55cEABeE709552",
      safeProxyFactoryAddress: "0xa6B71E26C5e0845f74c812102Ca7114b6a896AB2",
      multiSendCallOnlyAddress: "0x40A2aCCbd92BCA938b02010E17A5b8929b49130D",
      fallbackHandlerAddress: "",
      signMessageLibAddress: "",
      createCallAddress: "",
      simulateTxAccessorAddress: "",
    },
  });

  const safeAddress = Address.ofStringOrThrow(await safe.getAddress());
  const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(chainId, safeAddress);
  if (safeSdk === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Bad Request: No deployed safe found. ${JSON.stringify({
        safeAddress,
        chainId,
      })}`,
    );
  }
  const typedSafe = new TypedSafe(safeAddress, chainId, safeSdk);

  const mintAddresses = [...owners.map((x) => x.address), safeAddress];
  const mintAmounts = mintAddresses.map(() => parseEther("10000"));
  const testToken = await deployErc20Contract(mintAddresses, mintAmounts);
  const counterSmartContract = await deployCounterContract();

  return {
    provider: provider,
    chainId: chainId,
    owners: owners,
    executor: executor,
    typedSafe: typedSafe,
    contracts: contracts,
    testToken: testToken,
    counterSmartContract: counterSmartContract,
  };
};
