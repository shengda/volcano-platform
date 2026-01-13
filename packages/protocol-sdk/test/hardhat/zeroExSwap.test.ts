import { deployContracts } from "@fountain/solidity/test/utils/deploy";
import {
  AllowlistPolicy,
  SwapLimitPolicy,
  PolicyManager,
  Safe,
  SpendingLimitPolicy,
  execModuleTx,
} from "@fountain/solidity";

import {
  HDNodeWallet,
  JsonRpcProvider,
  NonceManager,
  Signer,
  Wallet,
  parseEther,
} from "ethers";
import { before, it } from "mocha";
import { expect } from "chai";
import {
  BIG_DELEGATE_TX_GAS_LIMIT,
  NATIVE_CURRENCY_ADDRESS,
  NULL_ADDRESS,
  swapPolicyInterface,
  tokenABI,
} from "../../src/constants";
import { Sinon } from "sinon";
import {
  INITIALIZE_EDITOR_POLICY_TAG,
  encodePolicyManagerChange,
  setProvider,
  setContractAddress,
  Swap,
  ADD_DELEGATES_TO_GROUP_POLICY_TAG,
  ADD_GROUP_TO_SAFE_POLICY_TAG,
  ADD_GROUP_POLICY_ACCESS_POLICY_TAG,
  MetaTransactionData,
  DelegateTxData,
  CALL,
  signDelegateTx,
  prepareProofsAndExecuteDelegateTx,
  executeSafeTransaction,
  EthSafeSignature,
  SafeCache,
  NO_SAFE_AT_ADDRESS,
  setAdapter,
} from "../../src";
import { deploySafeAccount } from "../utils/crypto";
import { ethers, upgrades } from "hardhat";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { Address } from "../../src/types/Address";
import { ChainId } from "../../src/types/ChainId";
import { randomBytes32 } from "../utils/random";
import {
  ADD_SWAP_LIMITS_POLICY_TAG,
  encodeSwapPolicyChange,
  SwapLimit,
} from "../../src/policies/swap-limit-policy";
import { createSwapTxData } from "../../src/swaps/utils";
import { addNetwork } from "../../src/networks";
import { CONTRACT_NETWORK } from "../utils/deploy";
import { ContractNetworksConfig } from "@safe-global/protocol-kit";
import { setContractNetworks } from "../../src/singletons/contract_networks";
import { ETH_SEPOLIA } from "../../src/assets/ETH_SEPOLIA";
import { mockOutSubgraphClient } from "../mockSubgraphs";

describe("0x swap", () => {
  let PROVIDER!: HardhatEthersProvider;
  let OWNERS!: HDNodeWallet[];
  let DELEGATES!: HDNodeWallet[];
  let DELEGATE_ADDRESSES!: Address[];
  let safe: Safe;
  let safeAddress: Address;
  let policyManagerContract: PolicyManager;
  let allowlistPolicyContract: AllowlistPolicy;
  let allowlistPolicyAddress: Address;
  let swapPolicyContract: SwapLimitPolicy;
  let swapPolicyAddress: Address;
  let spendingLimitPolicyContract: SpendingLimitPolicy;
  let spendingLimitPolicyAddress: Address;
  let chainId: ChainId;
  let SNAPSHOT_ID!: unknown;
  let EXECUTOR: Signer;
  let NATIVE_TO_WRAPPED_SWAP: Swap;
  let NATIVE_TO_ERC20_SWAP: Swap;
  let ZERO_EX_NATIVE_TO_WRAPPED_SWAP_RESPONSE: MetaTransactionData & {
    allowanceTarget: Address;
  };
  let ZERO_EX_NATIVE_TO_ERC20_SWAP_RESPONSE: MetaTransactionData & {
    allowanceTarget: Address;
  };
  let ERC20_TO_ERC20_SWAP: Swap;
  let ZERO_EX_ERC20_TO_ERC20_SWAP_RESPONSE: MetaTransactionData & {
    allowanceTarget: Address;
  };
  let ERC20_TO_NATIVE_SWAP: Swap;
  let ZERO_EX_ERC20_TO_NATIVE_SWAP_RESPONSE: MetaTransactionData & {
    allowanceTarget: Address;
  };
  let sinonStub: Sinon;

  before(async () => {
    PROVIDER = ethers.provider;
    PROVIDER.send("hardhat_reset", [
      {
        forking: {
          enabled: true,
          jsonRpcUrl:
            "https://sepolia.infura.io/v3/b65ba4f25f354bbb86e6bc123ac188ea",
          blockNumber: 6587970,
        },
        chainId: 31337,
      },
    ]);

    const network = await PROVIDER.getNetwork();
    chainId = ChainId.ofIntOrThrow(network.chainId);

    setProvider(chainId, PROVIDER);
    addNetwork({
      chainId,
      name: network.name,
      endpointUrl: "",
      explorerUrl: "",
      logoUrl: "",
      nativeToken: "ETH",
      tokens: ETH_SEPOLIA,
      deployments: {},
      isSupported: true,
    });

    OWNERS = Array.from({ length: 3 }, () => Wallet.createRandom(PROVIDER));
    DELEGATES = Array.from({ length: 3 }, () => Wallet.createRandom(PROVIDER));
    DELEGATE_ADDRESSES = DELEGATES.map((delegate) =>
      Address.ofStringOrThrow(delegate.address),
    );

    await Promise.all(
      [...OWNERS, ...DELEGATES].map((wallet) => {
        return PROVIDER.send("hardhat_setBalance", [
          wallet.address,
          "0x" + parseEther("100").toString(16),
        ]);
      }),
    );

    EXECUTOR = new NonceManager(OWNERS[0]);
    setAdapter(chainId, EXECUTOR);

    const contractNetworks = {
      [chainId.toString()]: {
        ...CONTRACT_NETWORK,
      },
    } as const satisfies ContractNetworksConfig;
    setContractNetworks(contractNetworks);

    const ownerAddresses = OWNERS.map((owner) => owner.address);
    // set 0x exchange proxy address for mainnet
    const contracts = await deployContracts(
      "0xdef1c0ded9bec7f1a1670819833240f027b25eff",
    );

    const proxyAddress = await contracts.policyManager.getAddress();

    const implementationAddress =
      await upgrades.erc1967.getImplementationAddress(proxyAddress);
    const enablePolicyManagerData =
      contracts.policyManager.interface.encodeFunctionData("enable", [
        proxyAddress,
      ]);

    safe = await deploySafeAccount(
      EXECUTOR,
      contracts.safeSingleton,
      contracts.safeProxyFactory,
      ownerAddresses,
      1,
      implementationAddress,
      enablePolicyManagerData,
    );
    safeAddress = Address.ofStringOrThrow(await safe.getAddress());
    await PROVIDER.send("hardhat_setBalance", [
      safeAddress,
      "0x" + parseEther("1").toString(16),
    ]);

    policyManagerContract = contracts.policyManager;
    setContractAddress(
      chainId,
      "policyManager",
      Address.ofStringOrThrow(await policyManagerContract.getAddress()),
    );
    spendingLimitPolicyContract = contracts.spendingLimitPolicy;
    spendingLimitPolicyAddress = Address.ofStringOrThrow(
      await spendingLimitPolicyContract.getAddress(),
    );
    setContractAddress(chainId, "spending", spendingLimitPolicyAddress);

    allowlistPolicyContract = contracts.allowlistPolicy;
    allowlistPolicyAddress = Address.ofStringOrThrow(
      await allowlistPolicyContract.getAddress(),
    );
    setContractAddress(chainId, "allowlistPolicy", allowlistPolicyAddress);

    swapPolicyContract = contracts.swapLimitPolicy;
    swapPolicyAddress = Address.ofStringOrThrow(
      await swapPolicyContract.getAddress(),
    );
    setContractAddress(chainId, "swapLimitPolicy", swapPolicyAddress);

    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");

    NATIVE_TO_WRAPPED_SWAP = {
      sellToken: NATIVE_CURRENCY_ADDRESS,
      buyToken: Address.ofStringOrThrow(
        "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
      ), // WETH
      sellAmount: parseEther("0.1"),
      buyAmount: parseEther("0.1"),
      recipient: safeAddress,
      type: "ZeroEx",
    };

    // Response from 0x API for query:
    // https://api.0x.org/swap/v1/quote?sellToken=0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE&buyToken=0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2&sellAmount=100000000000000000&skipValidation=true
    ZERO_EX_NATIVE_TO_WRAPPED_SWAP_RESPONSE = {
      value: "100000000000000000",
      allowanceTarget: NULL_ADDRESS,
      to: Address.ofStringOrThrow("0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2"),
      data: "0xd0e30db0869584cd000000000000000000000000100000000000000000000000000000000000001100000000000000000000000000000000000000005b9b23b957068cf353fc1da9",
    };

    NATIVE_TO_ERC20_SWAP = {
      sellToken: NATIVE_CURRENCY_ADDRESS,
      buyToken: Address.ofStringOrThrow(
        "0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984",
      ), // UNI
      sellAmount: parseEther("0.1"),
      buyAmount: 17718371232700468n,
      recipient: safeAddress,
      type: "ZeroEx",
    };

    // Response from 0x API for query:
    // https://sepolia.api.0x.org/swap/v1/quote?sellToken=0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE&buyToken=0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984&sellAmount=100000000000000000&skipValidation=true
    ZERO_EX_NATIVE_TO_ERC20_SWAP_RESPONSE = {
      value: "100000000000000000",
      allowanceTarget: NULL_ADDRESS,
      to: Address.ofStringOrThrow("0xdef1c0ded9bec7f1a1670819833240f027b25eff"),
      data: "0x415565b0000000000000000000000000eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee0000000000000000000000001f9840a85d5af5bf1d1762f925bdaddc4201f984000000000000000000000000000000000000000000000000016345785d8a0000000000000000000000000000000000000000000000000000003e5160a0b8ffc800000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000040000000000000000000000000000000000000000000000000000000000000080000000000000000000000000000000000000000000000000000000000000012000000000000000000000000000000000000000000000000000000000000004e000000000000000000000000000000000000000000000000000000000000005e0000000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000040000000000000000000000000eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee000000000000000000000000000000000000000000000000016345785d8a000000000000000000000000000000000000000000000000000000000000000000050000000000000000000000000000000000000000000000000000000000000040000000000000000000000000000000000000000000000000000000000000036000000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000000000000000000000000000000fff9976782d46cc05630d1f6ebab18b2324d6b140000000000000000000000001f9840a85d5af5bf1d1762f925bdaddc4201f98400000000000000000000000000000000000000000000000000000000000001400000000000000000000000000000000000000000000000000000000000000320000000000000000000000000000000000000000000000000000000000000032000000000000000000000000000000000000000000000000000000000000002e0000000000000000000000000000000000000000000000000016345785d8a0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000003200000000000000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000012556e6973776170563300000000000000000000000000000000000000000000000000000000000000016345785d8a0000000000000000000000000000000000000000000000000000003e6957ed7eb174000000000000000000000000000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000000c00000000000000000000000003bfa4769fb09eefc5a80d6e87c3b9c650f7ae48e00000000000000000000000000000000000000000000000000000000000000600000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000002bfff9976782d46cc05630d1f6ebab18b2324d6b14000bb81f9840a85d5af5bf1d1762f925bdaddc4201f9840000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000004000000000000000000000000000000000000000000000000000000000000000a0000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000000010000000000000000000000001f9840a85d5af5bf1d1762f925bdaddc4201f984000000000000000000000000000000000000000000000000000017f74cc5b1ac000000000000000000000000ad01c20d5886137e056775af56915de824c8fce50000000000000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000000000000000000000004000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000004000000000000000000000000000000000000000000000000000000000000000a00000000000000000000000000000000000000000000000000000000000000002000000000000000000000000fff9976782d46cc05630d1f6ebab18b2324d6b14000000000000000000000000eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee0000000000000000000000000000000000000000000000000000000000000000869584cd00000000000000000000000010000000000000000000000000000000000000110000000000000000000000000000000000000000412c79935b9fb5540ca6026b",
    };

    ERC20_TO_ERC20_SWAP = {
      sellToken: Address.ofStringOrThrow(
        "0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984",
      ), // UNI
      buyToken: Address.ofStringOrThrow(
        "0x779877a7b0d9e8603169ddbd7836e478b4624789",
      ), // LINK
      sellAmount: parseEther("0.01"),
      buyAmount: 17615571343755044997n,
      recipient: safeAddress,
      type: "ZeroEx",
    };

    // Response from 0x API for query:
    // https://sepolia.api.0x.org/swap/v1/quote?sellToken=0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984&buyToken=0x779877a7b0d9e8603169ddbd7836e478b4624789&sellAmount=10000000000000000&skipValidation=true
    ZERO_EX_ERC20_TO_ERC20_SWAP_RESPONSE = {
      value: "0",
      allowanceTarget: Address.ofStringOrThrow(
        "0xdef1c0ded9bec7f1a1670819833240f027b25eff",
      ),
      to: Address.ofStringOrThrow("0xdef1c0ded9bec7f1a1670819833240f027b25eff"),
      data: "0x415565b00000000000000000000000001f9840a85d5af5bf1d1762f925bdaddc4201f984000000000000000000000000779877a7b0d9e8603169ddbd7836e478b4624789000000000000000000000000000000000000000000000000002386f26fc10000000000000000000000000000000000000000000000000000f20451d91e3ae01f00000000000000000000000000000000000000000000000000000000000000a00000000000000000000000000000000000000000000000000000000000000003000000000000000000000000000000000000000000000000000000000000006000000000000000000000000000000000000000000000000000000000000006000000000000000000000000000000000000000000000000000000000000000700000000000000000000000000000000000000000000000000000000000000000500000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000540000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001f9840a85d5af5bf1d1762f925bdaddc4201f984000000000000000000000000779877a7b0d9e8603169ddbd7836e478b462478900000000000000000000000000000000000000000000000000000000000001400000000000000000000000000000000000000000000000000000000000000500000000000000000000000000000000000000000000000000000000000000050000000000000000000000000000000000000000000000000000000000000004a0000000000000000000000000000000000000000000000000002386f26fc10000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000005000000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000004000000000000000000000000000000000000000000000000000000000000001c000000000000000000000000000000012556e69737761705633000000000000000000000000000000000000000000000000000000000000000010e0198eaee00000000000000000000000000000000000000000000000000074a18bcd7efda2f8000000000000000000000000000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000003bfa4769fb09eefc5a80d6e87c3b9c650f7ae48e0000000000000000000000000000000000000000000000000000000000000060000000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000421f9840a85d5af5bf1d1762f925bdaddc4201f984000bb8fff9976782d46cc05630d1f6ebab18b2324d6b14002710779877a7b0d9e8603169ddbd7836e478b462478900000000000000000000000000000000000000000000000000000000000000000000000000000000000000000012556e69737761705633000000000000000000000000000000000000000000000000000000000000000012a6d8e11220000000000000000000000000000000000000000000000000007dbfd9033b2a9c7a000000000000000000000000000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000003bfa4769fb09eefc5a80d6e87c3b9c650f7ae48e0000000000000000000000000000000000000000000000000000000000000060000000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000421f9840a85d5af5bf1d1762f925bdaddc4201f984002710fff9976782d46cc05630d1f6ebab18b2324d6b14000bb8779877a7b0d9e8603169ddbd7836e478b462478900000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000004000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000001000000000000000000000000779877a7b0d9e8603169ddbd7836e478b4624789000000000000000000000000000000000000000000000000005d12f79bed5f53000000000000000000000000ad01c20d5886137e056775af56915de824c8fce50000000000000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000000000000000000000004000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000004000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000020000000000000000000000001f9840a85d5af5bf1d1762f925bdaddc4201f984000000000000000000000000eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee0000000000000000000000000000000000000000000000000000000000000000869584cd0000000000000000000000001000000000000000000000000000000000000011000000000000000000000000000000000000000021bf212f0f421b13f2159495",
    };

    ERC20_TO_NATIVE_SWAP = {
      sellToken: Address.ofStringOrThrow(
        "0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984",
      ), // UNI
      buyToken: NATIVE_CURRENCY_ADDRESS,
      sellAmount: parseEther("0.01"),
      buyAmount: 55909667775852150n,
      recipient: safeAddress,
      type: "ZeroEx",
    };

    // Response from 0x API for query:
    // https://sepolia.api.0x.org/swap/v1/quote?sellToken=0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984&buyToken=0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE&sellAmount=10000000000000000&skipValidation=true
    ZERO_EX_ERC20_TO_NATIVE_SWAP_RESPONSE = {
      value: "0",
      allowanceTarget: Address.ofStringOrThrow(
        "0xdef1c0ded9bec7f1a1670819833240f027b25eff",
      ),
      to: Address.ofStringOrThrow("0xdef1c0ded9bec7f1a1670819833240f027b25eff"),
      data: "0x415565b00000000000000000000000001f9840a85d5af5bf1d1762f925bdaddc4201f984000000000000000000000000eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee000000000000000000000000000000000000000000000000002386f26fc1000000000000000000000000000000000000000000000000000000c4a44b7f8d540400000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000040000000000000000000000000000000000000000000000000000000000000080000000000000000000000000000000000000000000000000000000000000044000000000000000000000000000000000000000000000000000000000000004e000000000000000000000000000000000000000000000000000000000000005e0000000000000000000000000000000000000000000000000000000000000000500000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000360000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001f9840a85d5af5bf1d1762f925bdaddc4201f984000000000000000000000000fff9976782d46cc05630d1f6ebab18b2324d6b1400000000000000000000000000000000000000000000000000000000000001400000000000000000000000000000000000000000000000000000000000000320000000000000000000000000000000000000000000000000000000000000032000000000000000000000000000000000000000000000000000000000000002e0000000000000000000000000000000000000000000000000002386f26fc10000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000003200000000000000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000012556e6973776170563300000000000000000000000000000000000000000000000000000000000000002386f26fc1000000000000000000000000000000000000000000000000000000c4efeb36087a16000000000000000000000000000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000000c00000000000000000000000003bfa4769fb09eefc5a80d6e87c3b9c650f7ae48e00000000000000000000000000000000000000000000000000000000000000600000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000002b1f9840a85d5af5bf1d1762f925bdaddc4201f984000bb8fff9976782d46cc05630d1f6ebab18b2324d6b14000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000040000000000000000000000000fff9976782d46cc05630d1f6ebab18b2324d6b14ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff0000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000004000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000001000000000000000000000000eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee00000000000000000000000000000000000000000000000000004b9fb67b2612000000000000000000000000ad01c20d5886137e056775af56915de824c8fce50000000000000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000000000000000000000004000000000000000000000000000000000000000000000000000000000000000c000000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000040000000000000000000000000000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000000010000000000000000000000001f9840a85d5af5bf1d1762f925bdaddc4201f9840000000000000000000000000000000000000000000000000000000000000000869584cd00000000000000000000000010000000000000000000000000000000000000110000000000000000000000000000000000000000bb2ea2797ba83564a7386708",
    };
  });

  afterEach(async () => {
    await PROVIDER.send("evm_revert", [SNAPSHOT_ID]);
    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");

    EXECUTOR = new NonceManager(OWNERS[0]);
    sinonStub.restore();
  });

  it("owner should execute a native to ERC20 token swap", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target,
      swapPolicyAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
    });
    await executeOwnerSwap(
      NATIVE_TO_ERC20_SWAP,
      ZERO_EX_NATIVE_TO_ERC20_SWAP_RESPONSE,
      0,
    );

    await validateBalance(
      NATIVE_TO_ERC20_SWAP.buyToken,
      NATIVE_TO_ERC20_SWAP.buyAmount,
    );
  });

  it("owner should execute an ERC20 to native token swap", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target,
      swapPolicyAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
    });
    // First get some UNI
    await executeOwnerSwap(
      NATIVE_TO_ERC20_SWAP,
      ZERO_EX_NATIVE_TO_ERC20_SWAP_RESPONSE,
      0,
    );

    const balance = await PROVIDER.getBalance(safeAddress);

    // Then swap to ETH
    await executeOwnerSwap(
      ERC20_TO_NATIVE_SWAP,
      ZERO_EX_ERC20_TO_NATIVE_SWAP_RESPONSE,
      1,
    );

    await validateBalance(
      NATIVE_CURRENCY_ADDRESS,
      balance + ERC20_TO_NATIVE_SWAP.buyAmount,
    );
  });

  it("owner should execute an ERC20 to ERC20 token swap", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target,
      swapPolicyAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
    });
    // First get some UNI
    await executeOwnerSwap(
      NATIVE_TO_ERC20_SWAP,
      ZERO_EX_NATIVE_TO_ERC20_SWAP_RESPONSE,
      0,
    );

    // Then swap to LINK
    await executeOwnerSwap(
      ERC20_TO_ERC20_SWAP,
      ZERO_EX_ERC20_TO_ERC20_SWAP_RESPONSE,
      1,
    );

    await validateBalance(
      ERC20_TO_ERC20_SWAP.buyToken,
      ERC20_TO_ERC20_SWAP.buyAmount,
    );
  });

  // Skipped because we don't support wrapping tokens
  it.skip("delegate should execute a native token to wrapped token swap", async () => {
    await executeDelegateSwap(
      NATIVE_TO_WRAPPED_SWAP,
      ZERO_EX_NATIVE_TO_WRAPPED_SWAP_RESPONSE,
    );
  });

  it("delegate should execute a native token to ERC20 token swap", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target,
      swapPolicyAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
    });
    await executeDelegateSwap(
      NATIVE_TO_ERC20_SWAP,
      ZERO_EX_NATIVE_TO_ERC20_SWAP_RESPONSE,
    );

    await validateBalance(
      NATIVE_TO_ERC20_SWAP.buyToken,
      NATIVE_TO_ERC20_SWAP.buyAmount,
    );
  });

  it("delegate should execute an ERC20 token to native token swap", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target,
      swapPolicyAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
    });
    // First get some UNI
    await executeOwnerSwap(
      NATIVE_TO_ERC20_SWAP,
      ZERO_EX_NATIVE_TO_ERC20_SWAP_RESPONSE,
      0,
    );

    const balance = await PROVIDER.getBalance(safeAddress);

    // Then swap to ETH
    await executeDelegateSwap(
      ERC20_TO_NATIVE_SWAP,
      ZERO_EX_ERC20_TO_NATIVE_SWAP_RESPONSE,
    );

    await validateBalance(
      NATIVE_CURRENCY_ADDRESS,
      balance + ERC20_TO_NATIVE_SWAP.buyAmount,
    );
  });

  it("delegate should execute an ERC20 token to ERC20 token swap", async () => {
    sinonStub = mockOutSubgraphClient({
      policyManagerAddress: policyManagerContract.target,
      swapPolicyAddress,
      spendingLimitPolicyAddress,
      allowlistPolicyAddress,
    });
    // First get some UNI
    await executeOwnerSwap(
      NATIVE_TO_ERC20_SWAP,
      ZERO_EX_NATIVE_TO_ERC20_SWAP_RESPONSE,
      0,
    );

    // Then swap to LINK
    await executeDelegateSwap(
      ERC20_TO_ERC20_SWAP,
      ZERO_EX_ERC20_TO_ERC20_SWAP_RESPONSE,
    );

    await validateBalance(
      ERC20_TO_ERC20_SWAP.buyToken,
      ERC20_TO_ERC20_SWAP.buyAmount,
    );
  });

  const executeDelegateSwap = async (
    swap: Swap,
    zeroExResponse: MetaTransactionData & { allowanceTarget: Address },
  ) => {
    const groupId = randomBytes32();
    await addEditor(groupId);
    await addGroupToSafe(groupId);
    await addDelegates(groupId, DELEGATE_ADDRESSES);
    await addGroupPolicyAccess(groupId, [swapPolicyAddress]);

    const swapLimit: SwapLimit[] = [
      {
        inputTokenAmount: parseEther("1"),
        outputToken: swap.buyToken,
        timePeriod: "Daily",
      },
    ];

    await addSwapLimits(groupId, swap.sellToken, swapLimit);

    const swapTxData = await createSwapTxData({
      value: BigInt(zeroExResponse.value),
      to: Address.ofStringOrThrow(zeroExResponse.to),
      data: zeroExResponse.data,
      allowanceTarget: zeroExResponse.allowanceTarget,
      sellToken: swap.sellToken,
      sellAmount: swap.sellAmount,
    });

    const delegateSwapTx: DelegateTxData = {
      ...swapTxData,
      safe: safeAddress,
      delegate: DELEGATE_ADDRESSES[0]!,
      operation: swapTxData.operation ?? CALL,
      transactionIndex: "0",
      groupId,
    };

    const signature = await signDelegateTx({
      chainId,
      signer: DELEGATES[0],
      delegateTx: delegateSwapTx,
    });

    await expect(
      prepareProofsAndExecuteDelegateTx({
        chainId,
        executor: DELEGATES[0],
        delegateTx: delegateSwapTx,
        delegateSignature: signature,
        policyProofKeyOverride: swap.sellToken,
        allowedPolicyTypes: ["swapLimitPolicy"],
        txOptions: {
          gasLimit: BIG_DELEGATE_TX_GAS_LIMIT,
        },
      }),
    ).to.emit(policyManagerContract, "DelegateTxExecutionSuccess");
  };

  const executeOwnerSwap = async (
    swap: Swap,
    zeroExResponse: MetaTransactionData & { allowanceTarget: Address },
    nonce: number,
  ) => {
    const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
      chainId,
      safeAddress,
    );
    if (safeSdk === NO_SAFE_AT_ADDRESS) {
      throw new Error(
        `Safe could not be resolved! ${JSON.stringify({
          safeAddress,
          chainId,
        })}`,
      );
    }

    const swapTxData = await createSwapTxData({
      value: BigInt(zeroExResponse.value),
      to: Address.ofStringOrThrow(zeroExResponse.to),
      data: zeroExResponse.data,
      allowanceTarget: zeroExResponse.allowanceTarget,
      sellToken: swap.sellToken,
      sellAmount: swap.sellAmount,
    });

    const safeTx = await safeSdk.createTransaction({
      transactions: [
        {
          to: swapTxData.to,
          value: swapTxData.value,
          data: swapTxData.data,
          operation: swapTxData.operation,
        },
      ],
      options: { nonce },
    });

    const sig = await safeSdk.signTypedData(safeTx, "v4");

    await expect(
      executeSafeTransaction({
        chainId: chainId,
        safeAddress: safeAddress,
        signatures: [
          new EthSafeSignature(await EXECUTOR.getAddress(), sig.data),
        ],
        txData: safeTx.data,
        executor: EXECUTOR,
      }),
    ).to.not.be.reverted;
  };

  const addDelegates = async (
    groupId: string,
    delegates: readonly Address[],
  ) => {
    const txData = encodePolicyManagerChange({
      type: ADD_DELEGATES_TO_GROUP_POLICY_TAG,
      groupId,
      delegates,
    });

    await execModuleTx(safe, policyManagerContract, OWNERS, txData, EXECUTOR);
  };

  const addGroupToSafe = async (groupId: string) => {
    const txData = encodePolicyManagerChange({
      type: ADD_GROUP_TO_SAFE_POLICY_TAG,
      groupId,
    });

    await execModuleTx(safe, policyManagerContract, OWNERS, txData, EXECUTOR);
  };

  const addGroupPolicyAccess = async (
    groupId: string,
    policies: readonly Address[],
  ) => {
    const txData = encodePolicyManagerChange({
      type: ADD_GROUP_POLICY_ACCESS_POLICY_TAG,
      groupId,
      policies,
    });

    await execModuleTx(safe, policyManagerContract, OWNERS, txData, EXECUTOR);
  };

  const addSwapLimits = async (
    groupId: string,
    inputToken: Address,
    swapLimits: readonly SwapLimit[],
  ) => {
    const swapPolicyTxData = encodeSwapPolicyChange({
      type: ADD_SWAP_LIMITS_POLICY_TAG,
      groupId,
      inputToken,
      limits: swapLimits,
    });

    const txData = swapPolicyInterface.encodeFunctionData("multicall", [
      [swapPolicyTxData],
    ]);

    await execModuleTx(safe, swapPolicyContract, OWNERS, txData, EXECUTOR);
  };

  const addEditor = async (groupId: string): Promise<void> => {
    const txData = encodePolicyManagerChange({
      type: INITIALIZE_EDITOR_POLICY_TAG,
      groupId,
    });

    await execModuleTx(safe, policyManagerContract, OWNERS, txData, EXECUTOR);
  };

  const validateBalance = async (
    token: Address,
    expected: bigint,
    slippage: bigint = 1n, // percentage in range [0, 100]
  ) => {
    const delta = (expected * slippage) / 100n;

    if (token === NATIVE_CURRENCY_ADDRESS) {
      expect(await PROVIDER.getBalance(safeAddress)).to.be.closeTo(
        expected,
        delta,
      );
    } else {
      const contract = new ethers.Contract(
        token,
        tokenABI,
        PROVIDER as unknown as JsonRpcProvider,
      );
      expect(await contract.balanceOf(safeAddress)).to.be.closeTo(
        expected,
        delta,
      );
    }
  };
});
