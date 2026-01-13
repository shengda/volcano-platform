import { ethers, formatUnits, Provider } from "ethers";
import { StaticJsonRpcProvider } from "@ethersproject/providers";

const HEALTH_FACTOR_ABI = [
  "function getUserAccountData(address user) view returns (uint256 totalCollateralETH, uint256 totalDebtETH, uint256 availableBorrowsETH, uint256 currentLiquidationThreshold, uint256 ltv, uint256 healthFactor)",
];

export interface HealthFactorInfo {
  totalCollateralETH: string;
  totalDebtETH: string;
  availableBorrowsETH: string;
  currentLiquidationThreshold: string;
  ltv: string;
  healthFactor: string;
  parsedHealthFactor: string;
}

export const getHealthFactor = async ({
  lendingPoolAddress,
  userAddress,
  provider,
}: {
  lendingPoolAddress: string;
  userAddress: string;
  provider: StaticJsonRpcProvider | Provider;
}): Promise<HealthFactorInfo> => {
  // Create contract instance
  const lendingPool = new ethers.Contract(
    lendingPoolAddress,
    HEALTH_FACTOR_ABI,
    provider as Provider,
  );

  // Call getUserAccountData to fetch health factor
  const data = await lendingPool.getUserAccountData?.(userAddress);
  const parsedHealthFactor = formatUnits(data.healthFactor, 18);

  return {
    totalCollateralETH: data.totalCollateralETH,
    totalDebtETH: data.totalDebtETH,
    availableBorrowsETH: data.availableBorrowsETH,
    currentLiquidationThreshold: data.currentLiquidationThreshold,
    ltv: data.ltv,
    healthFactor: data.healthFactor,
    parsedHealthFactor,
  };
};
