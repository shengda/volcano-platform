import { twMerge } from "tailwind-merge";

export const AaveIcon = ({ className }: { className?: string }) => {
  return (
    <img
      src="https://cdn3d.iconscout.com/3d/premium/thumb/aave-3d-icon-download-in-png-blend-fbx-gltf-file-formats--bitcoin-logo-currency-finance-glass-crypto-coin-vol-1-pack-science-technology-icons-6876135.png?f=webp"
      className={twMerge("h-4 w-4", className)}
    />
  );
};
