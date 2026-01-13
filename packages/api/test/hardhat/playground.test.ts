import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { setupUserAndOrg } from "../util/setupTestAuth";
import { TestApiContext, setupTestContext } from "../util/setupTestContext";
import { setupTestDb } from "../util/setupTestDb";
import {
  setContractAddress,
  setProvider,
  tokenInterface,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import {
  IUniswapV2Pair,
  MintableERC20,
  TestUniswapV2Router,
  MintableERC20__factory,
} from "@fountain/solidity";
import { deployAndSetupUniswapV2EqualPair } from "@fountain/solidity/test/utils/deploy";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { expect } from "chai";
import { parseEther, parseUnits, Wallet } from "ethers";
import { ethers } from "hardhat";

let CONTEXT!: TestApiContext;
let LIQUIDITY_CONTEXT!: {
  mockUSDC: MintableERC20;
  mockUSDT: MintableERC20;
  uniswapV2Pair: IUniswapV2Pair;
  uniswapV2Router: TestUniswapV2Router;
};
let DB!: StartedPostgreSqlContainer;

const API = buildYogaExecutor();

let LP_OWNER!: Wallet;
const FAKE_PRIVATE_KEY =
  "b90b4cc191321332e14c4553ebf091d3d75fcdcf3db334a9ae3e90d36b34b120";

describe("api playground", () => {
  before(async () => (DB = await setupTestDb()));
  after(() => DB.stop());
  before(async () => {
    CONTEXT = await setupTestContext({ ownersCount: 3, threshold: 2 });

    await setupUserAndOrg();

    LP_OWNER = new Wallet(FAKE_PRIVATE_KEY, ethers.provider);
    process.env.PLAYGROUND_KEY = FAKE_PRIVATE_KEY;
    ethers.provider.send("hardhat_setBalance", [
      LP_OWNER.address,
      "0x" + parseEther("100").toString(16),
    ]);

    LIQUIDITY_CONTEXT = await deployAndSetupUniswapV2EqualPair(
      LP_OWNER as unknown as HardhatEthersSigner,
    );
    setContractAddress(
      CONTEXT.chainId,
      "uniswapV2Factory",
      Address.ofStringOrThrow("0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f"), // we just store this for fork tests
    );
    setContractAddress(
      CONTEXT.chainId,
      "uniswapV2Router",
      Address.ofStringOrThrow(
        LIQUIDITY_CONTEXT.uniswapV2Router.target.toString(),
      ),
    );

    setProvider(CONTEXT.chainId, ethers.provider);
  });

  it("Setup liquidity pool ok", async () => {
    const lpProvisionUSDC = parseUnits("100000", 6);
    const lpProvisionUSDT = parseUnits("100000", 8);

    const approveTx1 = await LP_OWNER.sendTransaction({
      to: LIQUIDITY_CONTEXT.mockUSDC.target,
      value: "0x00",
      data: tokenInterface.encodeFunctionData("approve", [
        LIQUIDITY_CONTEXT.uniswapV2Router.target,
        lpProvisionUSDC,
      ]),
    });

    const approveTx2 = await LP_OWNER.sendTransaction({
      to: LIQUIDITY_CONTEXT.mockUSDT.target,
      value: "0x00",
      data: tokenInterface.encodeFunctionData("approve", [
        LIQUIDITY_CONTEXT.uniswapV2Router.target,
        lpProvisionUSDT,
      ]),
    });

    await approveTx1.wait();

    await approveTx2.wait();

    await (
      await LIQUIDITY_CONTEXT.uniswapV2Router
        .connect(LP_OWNER)
        .addLiquidity(
          LIQUIDITY_CONTEXT.mockUSDC.target,
          LIQUIDITY_CONTEXT.mockUSDT.target,
          lpProvisionUSDC,
          lpProvisionUSDT,
          0,
          0,
          LP_OWNER.address,
          new Date().getTime() + 1000,
        )
    ).wait(1);
  });
  it("Check the price ok", async () => {
    const result = await API({
      document: GET_PRICE_DOC,
      variables: {
        token0: Address.ofStringOrThrow(
          LIQUIDITY_CONTEXT.mockUSDC.target.toString(),
        ),
        token1: Address.ofStringOrThrow(
          LIQUIDITY_CONTEXT.mockUSDT.target.toString(),
        ),
        chainId: CONTEXT.chainId,
      },
    });
    assertSingleValue(result);
    expect(result?.data?.getPriceByReserves).to.equal("100");
  });
  it("increase the price ok", async () => {
    const newPrice = 200;
    await API({
      document: CHANGE_PRICE_DOC,
      variables: {
        newPrice,
        token0: Address.ofStringOrThrow(
          LIQUIDITY_CONTEXT.mockUSDC.target.toString(),
        ),
        token1: Address.ofStringOrThrow(
          LIQUIDITY_CONTEXT.mockUSDT.target.toString(),
        ),
        chainId: CONTEXT.chainId,
      },
    });
    // then when we requery the price it should be 200
    const result = await API({
      document: GET_PRICE_DOC,
      variables: {
        token0: Address.ofStringOrThrow(
          LIQUIDITY_CONTEXT.mockUSDC.target.toString(),
        ),
        token1: Address.ofStringOrThrow(
          LIQUIDITY_CONTEXT.mockUSDT.target.toString(),
        ),
        chainId: CONTEXT.chainId,
      },
    });
    assertSingleValue(result);
    expect(Number(result?.data?.getPriceByReserves)).to.be.closeTo(newPrice, 1);
  });
  it("reset the price back to 1 ok", async () => {
    const newPrice = 1;
    await API({
      document: CHANGE_PRICE_DOC,
      variables: {
        newPrice,
        token0: Address.ofStringOrThrow(
          LIQUIDITY_CONTEXT.mockUSDC.target.toString(),
        ),
        token1: Address.ofStringOrThrow(
          LIQUIDITY_CONTEXT.mockUSDT.target.toString(),
        ),
        chainId: CONTEXT.chainId,
      },
    });
    // then when we requery the price it should be 200
    const result = await API({
      document: GET_PRICE_DOC,
      variables: {
        token0: Address.ofStringOrThrow(
          LIQUIDITY_CONTEXT.mockUSDC.target.toString(),
        ),
        token1: Address.ofStringOrThrow(
          LIQUIDITY_CONTEXT.mockUSDT.target.toString(),
        ),
        chainId: CONTEXT.chainId,
      },
    });
    assertSingleValue(result);
    expect(Number(result?.data?.getPriceByReserves)).to.be.closeTo(newPrice, 1);
  });
  it("mock provide liquidity ok", async () => {
    // ensure no liquidity before
    const lpBefore = await MintableERC20__factory.connect(
      LIQUIDITY_CONTEXT.uniswapV2Pair.target.toString(),
      ethers.provider,
    ).balanceOf(CONTEXT.typedSafe.address);
    expect(lpBefore.toString()).to.equal("0");

    // then when we say add liquidity to this address
    await API({
      document: PROVIDE_LIQUIDITY_DOC,
      variables: {
        receiver: CONTEXT.typedSafe.address,
        token0: Address.ofStringOrThrow(
          LIQUIDITY_CONTEXT.mockUSDC.target.toString(),
        ),
        token1: Address.ofStringOrThrow(
          LIQUIDITY_CONTEXT.mockUSDT.target.toString(),
        ),
        chainId: CONTEXT.chainId,
      },
    });

    // then we should see liquidity appear
    const newLp = await MintableERC20__factory.connect(
      LIQUIDITY_CONTEXT.uniswapV2Pair.target.toString(),
      ethers.provider,
    ).balanceOf(CONTEXT.typedSafe.address);
    expect(Number(newLp)).to.be.greaterThan(0);
  });
});

const GET_PRICE_DOC = graphql(`
  query GetPriceByReserves(
    $token0: Address!
    $token1: Address!
    $chainId: ChainId!
  ) {
    getPriceByReserves(
      input: { token0: $token0, token1: $token1, chainId: $chainId }
    )
  }
`);

const PROVIDE_LIQUIDITY_DOC = graphql(`
  mutation ProvideLiquidity(
    $receiver: Address!
    $token0: Address!
    $token1: Address!
    $chainId: ChainId!
  ) {
    delegateProvideLiquidity(
      input: {
        receiver: $receiver
        token0: $token0
        token1: $token1
        chainId: $chainId
      }
    )
  }
`);

const CHANGE_PRICE_DOC = graphql(`
  mutation ChangePrice(
    $token0: Address!
    $token1: Address!
    $chainId: ChainId!
    $newPrice: Float!
  ) {
    changePrice(
      input: {
        token0: $token0
        token1: $token1
        chainId: $chainId
        newPrice: $newPrice
      }
    )
  }
`);
