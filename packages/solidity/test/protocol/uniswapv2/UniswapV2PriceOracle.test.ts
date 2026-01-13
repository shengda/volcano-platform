import { expect } from "chai";
import { ethers } from "hardhat";
import {
  UniswapV2PriceOracle,
  TestERC20ChangeDecimal,
  IUniswapV2Pair,
} from "../../../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { parseUnits } from "ethers";
import {
  deployAndSetupUniswapV2PairAndTokens,
  deployUniswapV2Oracle,
} from "../../utils/deploy";

const abiCoder = new ethers.AbiCoder();

describe("UniswapV2PriceOracle", function () {
  let owner: HardhatEthersSigner;
  let uniswapV2PriceOracle: UniswapV2PriceOracle;
  let mockUSDC: TestERC20ChangeDecimal;
  let mockWeth: TestERC20ChangeDecimal;
  let uniswapV2Pair: IUniswapV2Pair;

  beforeEach(async function () {
    [owner] = await ethers.getSigners();

    uniswapV2PriceOracle = await deployUniswapV2Oracle(owner);
    const uniswapV2Contracts =
      await deployAndSetupUniswapV2PairAndTokens(owner);
    mockUSDC = uniswapV2Contracts.mockUSDC;
    mockWeth = uniswapV2Contracts.mockWeth;
    uniswapV2Pair = uniswapV2Contracts.uniswapV2Pair;
  });
  it("should configure pool liquidity correctly", async function () {
    const reserves = await uniswapV2Pair.getReserves();
    const token0 = await uniswapV2Pair.token0();
    const token1 = await uniswapV2Pair.token1();
    const usdcReserve = token0 === mockUSDC.target ? reserves[0] : reserves[1];
    const wethReserve = token1 === mockWeth.target ? reserves[1] : reserves[0];
    expect(usdcReserve).to.equal(parseUnits("40000", 6));
    expect(wethReserve).to.equal(parseUnits("10", 18));
  });

  it("should return the correct price when base asset is token0", async function () {
    const price = await uniswapV2PriceOracle.getPrice(
      mockUSDC.target,
      mockWeth.target,
      abiCoder.encode(["address"], [uniswapV2Pair.target]),
    );

    // 4000 USDC / 1 WETH = 4000 USDC per WETH
    expect(price).to.equal(parseUnits("4000", 6));
  });

  it("should return the correct price when base asset is token1", async function () {
    const price = await uniswapV2PriceOracle.getPrice(
      mockWeth.target,
      mockUSDC.target,
      abiCoder.encode(["address"], [uniswapV2Pair.target]),
    );

    // 1 WETH / 4000 USDC = 0.00025 WETH per USDC
    expect(price).to.equal(parseUnits("0.00025", 18));
  });
});
