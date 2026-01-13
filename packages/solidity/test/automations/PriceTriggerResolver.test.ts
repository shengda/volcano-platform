import { expect } from "chai";
import { ethers } from "hardhat";
import {
  UniswapV2PriceOracle,
  TestERC20ChangeDecimal,
  IUniswapV2Pair,
  PriceTriggerResolver,
} from "../../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { parseUnits } from "ethers";
import {
  deployAndSetupUniswapV2PairAndTokens,
  deployUniswapV2Oracle,
} from "../utils/deploy";
import { encodePriceTriggerArgs } from "../utils/gelatoUtils";

const abiCoder = new ethers.AbiCoder();

describe("PriceTriggerResolver", function () {
  let owner: HardhatEthersSigner;
  let uniswapV2PriceOracle: UniswapV2PriceOracle;
  let mockUSDC: TestERC20ChangeDecimal;
  let mockWeth: TestERC20ChangeDecimal;
  let uniswapV2Pair: IUniswapV2Pair;
  let priceTriggerResolver: PriceTriggerResolver;

  beforeEach(async function () {
    const snapshotId = await ethers.provider.send("evm_snapshot", []);
    [owner] = await ethers.getSigners();

    const PriceTriggerResolver = await ethers.getContractFactory(
      "PriceTriggerResolver",
    );
    priceTriggerResolver = await PriceTriggerResolver.deploy();

    uniswapV2PriceOracle = await deployUniswapV2Oracle(owner);
    const uniswapV2Contracts =
      await deployAndSetupUniswapV2PairAndTokens(owner);
    mockUSDC = uniswapV2Contracts.mockUSDC;
    mockWeth = uniswapV2Contracts.mockWeth;
    uniswapV2Pair = uniswapV2Contracts.uniswapV2Pair;

    return async () => {
      await ethers.provider.send("evm_revert", [snapshotId]);
    };
  });

  it("should validate price correctly using oracle", async function () {
    const priceIsAboveThreshold = await priceTriggerResolver.validate(
      encodePriceTriggerArgs([
        {
          additionalArgs: abiCoder.encode(["address"], [uniswapV2Pair.target]),
          baseAsset: mockUSDC.target,
          condition: 2,
          oracle: uniswapV2PriceOracle.target,
          quoteAsset: mockWeth.target,
          threshold: parseUnits("3900", 6),
        },
      ]),
    );

    expect(priceIsAboveThreshold).to.be.true;
  });
});
