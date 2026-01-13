import { twMerge } from "tailwind-merge";

export const CurveIcon = ({ className }: { className?: string }) => {
  return (
    <img
      src="https://cryptologos.cc/logos/curve-dao-token-crv-logo.svg?v=035"
      className={twMerge("h-4 w-4", className)}
    />
  );
};
