import {
  AutomationManager,
  BalanceTriggerResolver,
  IAutomate,
} from "@fountain/solidity";
import { expect } from "chai";
import hre from "hardhat";
import { ethers } from "hardhat";
import {
  CONTRACT_NETWORK,
  deployAutomationManager,
  deployBalanceTriggerResolver,
  deploySafeWithAutomation,
} from "../utils/deploy";
import { ChainId } from "../../src/types/ChainId";
import {
  AutomationStatus,
  NATIVE_CURRENCY_ADDRESS,
  Operation,
  Transfer,
  Tx,
  createSafeTx,
  setAdapter,
  setContractAddress,
  setProvider,
  signSafeTransaction,
} from "../../src";
import { Address } from "../../src/types/Address";
import { setContractNetworks } from "../../src/singletons/contract_networks";
import Safe, { ContractNetworksConfig } from "@safe-global/protocol-kit";
import { randomAddress } from "../utils/random";
import {
  AutomationRequest,
  BalanceResolver,
  BalanceResolverNode,
  BlockTrigger,
  CREATE_AUTOMATION_TAG,
  GelatoModuleData,
  PROXY,
  RESOLVER,
  SINGLE_EXEC,
  TRIGGER,
  TRIGGER_TYPE_BLOCK,
  OnchainResolverNode,
  createAutomatedTransferTx,
  createCancelAutomationTx,
  decodeCreateAutomationTransaction,
  encodeAutomationManagerAction,
  encodeOnchainBalanceResolverArgs,
  encodeTrigger,
  encodeOnchainResolver,
  pauseAutomation,
  unpauseAutomation,
  LOGIC_TYPE_TO_BIGINT,
  OffchainAutomationRequest,
  CREATE_OFFCHAIN_AUTOMATION_TAG,
  precomputeOffchainTaskId,
  precomputeOnchainTaskId,
} from "../../src/automations";
import { MaxUint256, Signer } from "ethers";
import { encodeResolverArgs, getAllAutomations } from "../utils/automation";
import { setAddressBalance } from "../utils/crypto";
import { OperationType } from "ethers-multisend";

const AUTOMATE_ADDRESS = "0x2A6C106ae13B558BB9E2Ec64Bd2f1f7BEFF3A5E0";

const threshold = 1;
let chainId: ChainId;
let ownerKeys;
let automationManager: AutomationManager;
let balanceTriggerResolver: BalanceTriggerResolver;
let safeAccount: Safe;
let automate: IAutomate;
let gelato: Signer;
let SNAPSHOT_ID!: unknown;

describe("AutomationManager", () => {
  before(async () => {
    const network = await ethers.provider.getNetwork();
    chainId = ChainId.ofIntOrThrow(network.chainId);
    const signers = await ethers.getSigners();
    ownerKeys = signers.slice(0, 3);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const owners = ownerKeys.map((wallet: any) => wallet.address);
    setProvider(chainId, ethers.provider);
    setAdapter(chainId, ownerKeys[0]);

    automationManager = await deployAutomationManager();
    balanceTriggerResolver = await deployBalanceTriggerResolver();

    const automationManagerAddress = Address.ofStringOrThrow(
      await automationManager.getAddress(),
    );
    const balanceTriggerResolverAddress = Address.ofStringOrThrow(
      await balanceTriggerResolver.getAddress(),
    );

    setContractAddress(chainId, "automationManager", automationManagerAddress);
    setContractAddress(
      chainId,
      "balanceTriggerResolver",
      balanceTriggerResolverAddress,
    );

    automate = await ethers.getContractAt("IAutomate", AUTOMATE_ADDRESS);
    const gelatoAddress = await automate.gelato();

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [gelatoAddress],
    });
    gelato = await ethers.provider.getSigner(gelatoAddress);
    await setAddressBalance(gelatoAddress, "10");

    const contractNetworks = {
      [chainId.toString()]: CONTRACT_NETWORK,
    } as const satisfies ContractNetworksConfig;
    setContractNetworks(contractNetworks);
    safeAccount = await deploySafeWithAutomation({
      chainId,
      owners,
      threshold,
      automationManagerAddress,
      contractNetworks,
    });
    const safeAddress = await safeAccount.getAddress();

    await setAddressBalance(safeAddress, "1");

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

    SNAPSHOT_ID = await ethers.provider.send("evm_snapshot");
  });

  afterEach(async () => {
    await ethers.provider.send("evm_revert", [SNAPSHOT_ID]);
    SNAPSHOT_ID = await ethers.provider.send("evm_snapshot");
  });

  it("Should encode and decode automation tx", async () => {
    const safeAddress = Address.ofStringOrThrow(await safeAccount.getAddress());
    const transaction: Tx = {
      to: randomAddress(),
      value: "100",
      data: "0x",
      operation: Operation.Call,
    };
    const balanceResolver: BalanceResolver = {
      target: safeAddress,
      token: NATIVE_CURRENCY_ADDRESS,
      threshold: ethers.parseEther("1.5"),
      condition: "GreaterThan",
    };
    const balanceResolverNode: BalanceResolverNode = {
      type: "balance_resolver_node",
      resolvers: [balanceResolver],
    };
    const triggerResolverTree: OnchainResolverNode[] = [
      encodeOnchainResolver(chainId, balanceResolverNode),
    ];
    const moduleData: GelatoModuleData = {
      modules: ["Resolver", "Proxy"],
      args: ["0x", "0x"],
    };
    const approvers: Address[] = [];
    const feeToken = NATIVE_CURRENCY_ADDRESS;
    const maxExecutions = 69n;

    const preppedTransaction = {
      to: transaction.to,
      data: transaction.data,
      value: transaction.value,
      operation: transaction.operation,
    };
    const request: AutomationRequest = {
      transaction: preppedTransaction,
      triggerResolverTree,
      moduleData,
      maxExecutions,
      deadline: MaxUint256,
      approvers,
      feeToken,
    };
    const data = encodeAutomationManagerAction({
      type: CREATE_AUTOMATION_TAG,
      request,
    });

    const decoded = await decodeCreateAutomationTransaction(data);
    expect(decoded.type).to.equal("CreateAutomation");
    expect(decoded.request.transaction).to.deep.equal(preppedTransaction);
    expect(decoded.request.deadline).to.equal(MaxUint256);
    expect(decoded.request.feeToken).to.equal(feeToken);
    expect(decoded.request.triggerResolverTree).to.deep.equal(
      triggerResolverTree,
    );
    expect(decoded.request.moduleData).to.deep.equal(moduleData);
  });

  it("Should precompute offchain task ID appropriately", async () => {
    const safeAddress = Address.ofStringOrThrow(await safeAccount.getAddress());

    const request: OffchainAutomationRequest = {
      offchainFunctionHash: "QmcjPvvuG8bZwMSKixBZgHJbXsiNtYxWw7RGW1oHENRVnH",
      transactionGenerator: "zero_ex",
      transactionArgs:
        '{"chainId":8453,"apiParams":{"sellToken":"0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE","buyToken":"0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb","sellAmount":"100000000000000","slippagePercentage":"0.005"}}',
      resolverTreeArgs: [],
      moduleData: {
        modules: ["Proxy", "Web3Function", "Trigger"],
        args: [
          "0x",
          "0x",
          "0x000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000040000000000000000000000000000000000000000000000000000001923b550a1a000000000000000000000000000000000000000000000000000000000000ea60",
        ],
      },
      approvers: [],
      feeToken: Address.ofStringOrThrow(
        "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
      ),
      maxExecutions: 1n,
      deadline: 11579208923731619542357098500868790785326998466564056403n,
    };

    const expectedTaskId = await precomputeOffchainTaskId({
      request,
      safeAddress,
      chainId,
    });

    const automationManagerAddress = Address.ofStringOrThrow(
      await automationManager.getAddress(),
    );

    const data = encodeAutomationManagerAction({
      type: CREATE_OFFCHAIN_AUTOMATION_TAG,
      request,
    });

    const createAutomationData = {
      nonce: await safeAccount.getNonce(),
      operation: OperationType.Call,
      to: automationManagerAddress,
      value: "0",
      data,
    };

    const tx = await createSafeTx(chainId, safeAddress, createAutomationData);
    await setAddressBalance(safeAddress, "1.5");
    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });
    const signedTx = await signSafeTransaction({
      chainId,
      safeAddress,
      tx: tx.safeTx,
      ethers,
      signers: [ownerKeys[0]],
    });

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });
    let capturedTaskId;

    await expect(
      await safeAccount.executeTransaction(signedTx, { gasLimit: 30000000 }),
    )
      .to.emit(automationManager, "AutomationCreated")
      .withArgs(
        safeAddress,
        (ev) => (capturedTaskId = ev),
        false,
        () => true,
        0,
      );

    expect(capturedTaskId).to.equal(expectedTaskId);

    const againExpectedTaskId = await precomputeOffchainTaskId({
      request,
      safeAddress,
      chainId,
    });

    const againCreateAutomationData = {
      nonce: await safeAccount.getNonce(),
      operation: OperationType.Call,
      to: automationManagerAddress,
      value: "0",
      data,
    };

    const againTx = await createSafeTx(
      chainId,
      safeAddress,
      againCreateAutomationData,
    );
    await setAddressBalance(safeAddress, "1.5");
    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });
    const againSignedTx = await signSafeTransaction({
      chainId,
      safeAddress,
      tx: againTx.safeTx,
      ethers,
      signers: [ownerKeys[0]],
    });

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });
    let againCapturedTaskId;

    await expect(
      await safeAccount.executeTransaction(againSignedTx, {
        gasLimit: 30000000,
      }),
    )
      .to.emit(automationManager, "AutomationCreated")
      .withArgs(
        safeAddress,
        (ev) => (againCapturedTaskId = ev),
        false,
        () => true,
        1,
      );

    expect(againCapturedTaskId).to.equal(againExpectedTaskId);
  });

  it("Should precompute onchain task ID appropriately", async () => {
    const safeAddress = Address.ofStringOrThrow(await safeAccount.getAddress());

    const transaction: Tx = {
      to: randomAddress(),
      value: "100",
      data: "0x",
      operation: Operation.Call,
    };
    const balanceResolver: BalanceResolver = {
      target: safeAddress,
      token: NATIVE_CURRENCY_ADDRESS,
      threshold: ethers.parseEther("1.5"),
      condition: "GreaterThan",
    };
    const balanceResolverNode: BalanceResolverNode = {
      type: "balance_resolver_node",
      resolvers: [balanceResolver],
    };
    const triggerResolverTree: OnchainResolverNode[] = [
      encodeOnchainResolver(chainId, balanceResolverNode),
    ];
    const moduleData: GelatoModuleData = {
      modules: ["Resolver", "Proxy"],
      args: ["0x", "0x"],
    };
    const approvers: Address[] = [];
    const feeToken = NATIVE_CURRENCY_ADDRESS;
    const maxExecutions = 69n;

    const preppedTransaction = {
      to: transaction.to,
      data: transaction.data,
      value: transaction.value,
      operation: transaction.operation,
    };
    const request: AutomationRequest = {
      transaction: preppedTransaction,
      triggerResolverTree,
      moduleData,
      maxExecutions,
      deadline: MaxUint256,
      approvers,
      feeToken,
    };

    const expectedTaskId = await precomputeOnchainTaskId({
      request,
      safeAddress,
      chainId,
    });

    const automationManagerAddress = Address.ofStringOrThrow(
      await automationManager.getAddress(),
    );

    const data = encodeAutomationManagerAction({
      type: CREATE_AUTOMATION_TAG,
      request,
    });

    const createAutomationData = {
      nonce: await safeAccount.getNonce(),
      operation: OperationType.Call,
      to: automationManagerAddress,
      value: "0",
      data,
    };

    const tx = await createSafeTx(chainId, safeAddress, createAutomationData);
    await setAddressBalance(safeAddress, "1.5");
    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });
    const signedTx = await signSafeTransaction({
      chainId,
      safeAddress,
      tx: tx.safeTx,
      ethers,
      signers: [ownerKeys[0]],
    });

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });
    let capturedTaskId;

    await expect(
      await safeAccount.executeTransaction(signedTx, { gasLimit: 30000000 }),
    )
      .to.emit(automationManager, "AutomationCreated")
      .withArgs(
        safeAddress,
        (ev) => (capturedTaskId = ev),
        true,
        () => true,
        0,
      );

    expect(capturedTaskId).to.equal(expectedTaskId);

    const againExpectedTaskId = await precomputeOnchainTaskId({
      request,
      safeAddress,
      chainId,
    });

    const againCreateAutomationData = {
      nonce: await safeAccount.getNonce(),
      operation: OperationType.Call,
      to: automationManagerAddress,
      value: "0",
      data,
    };

    const againTx = await createSafeTx(
      chainId,
      safeAddress,
      againCreateAutomationData,
    );
    await setAddressBalance(safeAddress, "1.5");
    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });
    const againSignedTx = await signSafeTransaction({
      chainId,
      safeAddress,
      tx: againTx.safeTx,
      ethers,
      signers: [ownerKeys[0]],
    });

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });
    let againCapturedTaskId;

    await expect(
      await safeAccount.executeTransaction(againSignedTx, {
        gasLimit: 30000000,
      }),
    )
      .to.emit(automationManager, "AutomationCreated")
      .withArgs(
        safeAddress,
        (ev) => (againCapturedTaskId = ev),
        true,
        () => true,
        1,
      );

    expect(againCapturedTaskId).to.equal(againExpectedTaskId);
  });

  it("Cannot execute when balance trigger conditions not met", async () => {
    const safeAddress = Address.ofStringOrThrow(await safeAccount.getAddress());
    const automationNonce =
      await automationManager.automationNonces(safeAddress);
    const transfer: Transfer = {
      toAddress: randomAddress(),
      tokenAddress: NATIVE_CURRENCY_ADDRESS,
      amount: 100000n,
    };
    const trigger: BlockTrigger = {
      type: TRIGGER_TYPE_BLOCK,
    };
    const nonce = BigInt(await safeAccount.getNonce());
    const balanceResolver: BalanceResolver = {
      target: safeAddress,
      token: NATIVE_CURRENCY_ADDRESS,
      threshold: ethers.parseEther("1.5"),
      condition: "GreaterThan",
    };
    const balanceResolverNode: BalanceResolverNode = {
      type: "balance_resolver_node",
      resolvers: [balanceResolver],
    };
    const tx = await createAutomatedTransferTx({
      chainId,
      safeAddress,
      nonce,
      transfer,
      resolverNodes: [balanceResolverNode],
      singleExec: true,
      trigger,
      approvers: [],
      feeToken: NATIVE_CURRENCY_ADDRESS,
    });

    const signedTx = await signSafeTransaction({
      chainId,
      safeAddress,
      tx: tx.safeTx,
      ethers,
      signers: [ownerKeys[0]],
    });
    await safeAccount.executeTransaction(signedTx);

    const transferTx: Tx = {
      to: transfer.toAddress,
      data: "0x",
      value: transfer.amount.toString(),
      operation: Operation.Call,
    };

    const transferSafeTx = {
      ...transferTx,
      operation: Operation.Call,
    };
    const balanceTriggerResolverAddress = Address.ofStringOrThrow(
      await balanceTriggerResolver.getAddress(),
    );
    const triggerResolverTree = [
      {
        logicType: LOGIC_TYPE_TO_BIGINT["OPERAND"],
        operand: {
          resolver: balanceTriggerResolverAddress,
          resolverArgs: encodeOnchainBalanceResolverArgs([balanceResolver]),
        },
        childrenIndexes: [],
      },
    ];

    // insufficient balance
    const [canExec, _] = await automationManager.checker(
      safeAddress,
      automationNonce,
      {
        to: transferSafeTx.to,
        data: transferSafeTx.data,
        value: transferSafeTx.value,
        operation: transferSafeTx.operation,
      },
      triggerResolverTree,
    );
    expect(canExec).to.be.false;

    const allAutomations = await getAllAutomations(chainId);
    expect(allAutomations.length).to.equal(1);
    expect(allAutomations[0].safeAddress).to.equal(safeAddress);
    expect(allAutomations[0].automationNonce).to.equal(automationNonce);
    // expect(allAutomations[0].automationHash).to.equal(automationHash);
    expect(allAutomations[0].status).to.equal(AutomationStatus.ACTIVE);
  });

  it("Execute when balance trigger conditions are met for eth for greater than or equal", async () => {
    const safeAddress = Address.ofStringOrThrow(await safeAccount.getAddress());
    const automationNonce =
      await automationManager.automationNonces(safeAddress);
    const transfer: Transfer = {
      toAddress: randomAddress(),
      tokenAddress: NATIVE_CURRENCY_ADDRESS,
      amount: ethers.parseEther("0.1"),
    };
    const trigger: BlockTrigger = {
      type: TRIGGER_TYPE_BLOCK,
    };
    const nonce = BigInt(await safeAccount.getNonce());
    const balanceResolver: BalanceResolver = {
      target: safeAddress,
      token: NATIVE_CURRENCY_ADDRESS,
      threshold: ethers.parseEther("1.5"),
      condition: "GreaterThanOrEqual",
    };
    const balanceResolverNode: BalanceResolverNode = {
      type: "balance_resolver_node",
      resolvers: [balanceResolver],
    };
    const tx = await createAutomatedTransferTx({
      chainId,
      safeAddress,
      nonce,
      transfer,
      resolverNodes: [balanceResolverNode],
      singleExec: true,
      trigger,
      approvers: [],
      feeToken: NATIVE_CURRENCY_ADDRESS,
    });

    const signedTx = await signSafeTransaction({
      chainId,
      safeAddress,
      tx: tx.safeTx,
      ethers,
      signers: [ownerKeys[0]],
    });
    await safeAccount.executeTransaction(signedTx);

    const transferTx: Tx = {
      to: transfer.toAddress,
      data: "0x",
      value: transfer.amount.toString(),
      operation: Operation.Call,
    };
    const transferSafeTx = {
      ...transferTx,
      operation: Operation.Call,
    };
    const balanceTriggerResolverAddress = Address.ofStringOrThrow(
      await balanceTriggerResolver.getAddress(),
    );
    const triggerResolverTree = [
      {
        logicType: LOGIC_TYPE_TO_BIGINT["OPERAND"],
        operand: {
          resolver: balanceTriggerResolverAddress,
          resolverArgs: encodeOnchainBalanceResolverArgs([balanceResolver]),
        },
        childrenIndexes: [],
      },
    ];

    // insufficient balance
    const [canExecFail, _] = await automationManager.checker(
      safeAddress,
      automationNonce,
      {
        to: transferSafeTx.to,
        data: transferSafeTx.data,
        value: transferSafeTx.value,
        operation: transferSafeTx.operation,
      },
      triggerResolverTree,
    );
    expect(canExecFail).to.be.false;
    // transfer additional funds to get it equal to 1.5
    await setAddressBalance(safeAddress, "1.5");
    const [canExec, execData] = await automationManager.checker(
      safeAddress,
      automationNonce,
      {
        to: transferSafeTx.to,
        data: transferSafeTx.data,
        value: transferSafeTx.value,
        operation: transferSafeTx.operation,
      },
      triggerResolverTree,
    );
    expect(canExec).to.be.true;

    await hre.network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [safeAddress],
    });

    // successful execution
    const automationManagerAddress = Address.ofStringOrThrow(
      await automationManager.getAddress(),
    );
    const resolverData = automationManager.interface.encodeFunctionData(
      "checker",
      [
        safeAddress,
        automationNonce,
        {
          to: transferSafeTx.to,
          data: transferSafeTx.data,
          value: transferSafeTx.value,
          operation: transferSafeTx.operation,
        },
        triggerResolverTree,
      ],
    );
    const resolverModuleArgs = encodeResolverArgs(
      automationManagerAddress,
      resolverData,
    );
    const triggerModuleArgs = encodeTrigger(trigger);
    const moduleData = {
      modules: [RESOLVER, PROXY, SINGLE_EXEC, TRIGGER],
      args: [resolverModuleArgs, "0x", "0x", triggerModuleArgs],
    };

    await automate
      .connect(gelato)
      .exec(
        automationManagerAddress,
        automationManagerAddress,
        execData,
        moduleData,
        0n,
        NATIVE_CURRENCY_ADDRESS,
        true,
        {
          gasLimit: 1_000_000,
        },
      );

    // funds transferred
    const balance = await ethers.provider.getBalance(transfer.toAddress);
    expect(balance).to.equal(ethers.parseEther("0.1"));
  });

  it("should create and cancel an automation", async () => {
    const safeAddress = Address.ofStringOrThrow(await safeAccount.getAddress());
    const automationNonce =
      await automationManager.automationNonces(safeAddress);
    const transfer: Transfer = {
      toAddress: randomAddress(),
      tokenAddress: NATIVE_CURRENCY_ADDRESS,
      amount: 100000n,
    };
    const trigger: BlockTrigger = {
      type: TRIGGER_TYPE_BLOCK,
    };
    let nonce = BigInt(await safeAccount.getNonce());
    const balanceResolver: BalanceResolver = {
      target: safeAddress,
      token: NATIVE_CURRENCY_ADDRESS,
      threshold: ethers.parseEther("1.5"),
      condition: "GreaterThan",
    };
    const balanceResolverNode: BalanceResolverNode = {
      type: "balance_resolver_node",
      resolvers: [balanceResolver],
    };
    const tx = await createAutomatedTransferTx({
      chainId,
      safeAddress: Address.ofStringOrThrow(safeAddress),
      nonce,
      transfer,
      resolverNodes: [balanceResolverNode],
      singleExec: true,
      trigger,
      approvers: [],
      feeToken: NATIVE_CURRENCY_ADDRESS,
    });

    const signedTx = await signSafeTransaction({
      chainId,
      safeAddress,
      tx: tx.safeTx,
      ethers,
      signers: [ownerKeys[0]],
    });
    await safeAccount.executeTransaction(signedTx);

    nonce = BigInt(await safeAccount.getNonce());
    let allAutomations = await getAllAutomations(chainId);
    const taskId = allAutomations[0].taskId;
    const tx2 = await createCancelAutomationTx({
      chainId,
      safeAddress,
      nonce,
      automationNonce,
      taskId,
    });

    const signedTx2 = await signSafeTransaction({
      chainId,
      safeAddress,
      tx: tx2.safeTx,
      ethers,
      signers: [ownerKeys[0]],
    });
    await safeAccount.executeTransaction(signedTx2);
    allAutomations = await getAllAutomations(chainId);
    expect(allAutomations.length).to.equal(1);
    expect(allAutomations[0].safeAddress).to.equal(safeAddress);
    expect(allAutomations[0].automationNonce).to.equal(automationNonce);
    expect(allAutomations[0].status).to.equal(AutomationStatus.CANCELLED);
  });

  it("should create, pause and unpause an automation", async () => {
    const safeAddress = Address.ofStringOrThrow(await safeAccount.getAddress());
    const automationNonce =
      await automationManager.automationNonces(safeAddress);
    const transfer: Transfer = {
      toAddress: randomAddress(),
      tokenAddress: NATIVE_CURRENCY_ADDRESS,
      amount: 100000n,
    };
    const trigger: BlockTrigger = {
      type: TRIGGER_TYPE_BLOCK,
    };
    const nonce = BigInt(await safeAccount.getNonce());
    const balanceResolver: BalanceResolver = {
      target: safeAddress,
      token: NATIVE_CURRENCY_ADDRESS,
      threshold: ethers.parseEther("1.5"),
      condition: "GreaterThan",
    };
    const balanceResolverNode: BalanceResolverNode = {
      type: "balance_resolver_node",
      resolvers: [balanceResolver],
    };
    const tx = await createAutomatedTransferTx({
      chainId,
      safeAddress: Address.ofStringOrThrow(safeAddress),
      nonce,
      transfer,
      resolverNodes: [balanceResolverNode],
      singleExec: true,
      trigger,
      approvers: [],
      feeToken: NATIVE_CURRENCY_ADDRESS,
    });

    const signedTx = await signSafeTransaction({
      chainId,
      safeAddress,
      tx: tx.safeTx,
      ethers,
      signers: [ownerKeys[0]],
    });
    await safeAccount.executeTransaction(signedTx);

    let allAutomations = await getAllAutomations(chainId);

    await pauseAutomation({
      chainId,
      safeAddress,
      automationNonce,
      signer: ownerKeys[0],
    });
    allAutomations = await getAllAutomations(chainId);
    expect(allAutomations.length).to.equal(1);
    expect(allAutomations[0].safeAddress).to.equal(safeAddress);
    expect(allAutomations[0].automationNonce).to.equal(automationNonce);
    expect(allAutomations[0].status).to.equal(AutomationStatus.PAUSED);

    await unpauseAutomation({
      chainId,
      safeAddress,
      automationNonce,
      signer: ownerKeys[0],
    });
    allAutomations = await getAllAutomations(chainId);
    expect(allAutomations.length).to.equal(1);
    expect(allAutomations[0].safeAddress).to.equal(safeAddress);
    expect(allAutomations[0].automationNonce).to.equal(automationNonce);
    expect(allAutomations[0].status).to.equal(AutomationStatus.ACTIVE);
  });
});
