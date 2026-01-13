import hre, { ethers } from "hardhat";
import { expect } from "chai";
import { before } from "mocha";
import BN from "bignumber.js";

import { MAINNET_CHAIN_ID } from "../../../web3-functions/automation-manager/resolvers/types";
import { randomAddress } from "@fountain/solidity/test/utils/random";
import { getZeroExApiWrapperArgs } from "../../../web3-functions/automation-manager/transaction-generators/percentage-zero-ex-gen";
import { deployErc20Contract } from "@fountain/solidity/test/utils/deploy";
import { HDNodeWallet, parseEther, Wallet } from "ethers";
import { HardhatEthersProvider } from "@nomicfoundation/hardhat-ethers/internal/hardhat-ethers-provider";
import { NATIVE_CURRENCY_ADDRESS } from "../../../constants";

describe("PercentageZeroExGen", () => {
  let PROVIDER!: HardhatEthersProvider;
  let OWNERS!: HDNodeWallet[];
  let SNAPSHOT_ID!: unknown;

  before(async () => {
    PROVIDER = ethers.provider;
    OWNERS = Array.from({ length: 5 }, () => Wallet.createRandom(PROVIDER));
    const artifactNames = await hre.artifacts.getAllFullyQualifiedNames();
    console.log("All artifacts:", artifactNames);
    await Promise.all(
      OWNERS.map((owner) => {
        return PROVIDER.send("hardhat_setBalance", [
          owner.address,
          "0x" + parseEther("100000").toString(16),
        ]);
      }),
    );

    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  afterEach(async () => {
    await PROVIDER.send("evm_revert", [SNAPSHOT_ID]);
    SNAPSHOT_ID = await PROVIDER.send("evm_snapshot");
  });

  async function generateAndValidateTests(
    safeAddress: string,
    tokenAddress: string,
  ) {
    const zeroExParams = await getZeroExApiWrapperArgs({
      parsedArgs: {
        chainId: MAINNET_CHAIN_ID,
        sellPercentage: 100,
        apiParams: {
          sellToken: tokenAddress,
          sellAmount: undefined,
          buyToken: "0x6982508145454ce325ddbe4f5de9d403bb5bd159",
          buyAmount: undefined,
        },
      },
      safeAddress,
      provider: ethers.provider,
    });

    expect(zeroExParams.apiParams.sellAmount).to.equal(parseEther("10"));

    const tenPercentParams = await getZeroExApiWrapperArgs({
      parsedArgs: {
        chainId: MAINNET_CHAIN_ID,
        sellPercentage: 10,
        apiParams: {
          sellToken: tokenAddress,
          sellAmount: undefined,
          buyToken: "0x6982508145454ce325ddbe4f5de9d403bb5bd159",
          buyAmount: undefined,
        },
      },
      safeAddress,
      provider: ethers.provider,
    });

    expect(tenPercentParams.apiParams.sellAmount).to.equal(parseEther("1"));

    const percentage = 10.12343211234;
    const fractionalPercentParams = await getZeroExApiWrapperArgs({
      parsedArgs: {
        chainId: MAINNET_CHAIN_ID,
        sellPercentage: percentage,
        apiParams: {
          sellToken: tokenAddress,
          sellAmount: undefined,
          buyToken: "0x6982508145454ce325ddbe4f5de9d403bb5bd159",
          buyAmount: undefined,
        },
      },
      safeAddress,
      provider: ethers.provider,
    });

    const roundedTo9 = new BN(percentage).toFixed(11);

    // 18 decimals / 100 for percetnage
    const expectedResult = new BN(roundedTo9)
      .shiftedBy(-2)
      .multipliedBy(new BN(parseEther("10").toString()));

    expect(fractionalPercentParams.apiParams.sellAmount).to.equal(
      expectedResult,
    );
  }

  it("ERC20 balance trade", async () => {
    const erc20Token = await deployErc20Contract(
      OWNERS.map((owner) => owner.address),
      OWNERS.map(() => parseEther("10")),
      OWNERS[0],
    );
    const safeAddress = randomAddress();

    await erc20Token.transfer(safeAddress, parseEther("10"));

    await generateAndValidateTests(safeAddress, erc20Token.target.toString());
  });

  it("ETH balance trade", async () => {
    const safeAddress = randomAddress();
    // setBalance to 10 ether
    await PROVIDER.send("hardhat_setBalance", [
      safeAddress,
      "0x" + parseEther("10").toString(16),
    ]);

    await generateAndValidateTests(safeAddress, NATIVE_CURRENCY_ADDRESS);
  });
});
