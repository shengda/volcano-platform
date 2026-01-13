import { twMerge } from "tailwind-merge";

export const HypernativeIcon = ({ className }: { className?: string }) => {
  return (
    <img
      src="https://cdn.prod.website-files.com/66858273967336afdd98ef85/6691955161a0eb566136f5be_Hypernative-Fav-Icon_01.png"
      className={twMerge("h-4 w-4", className)}
    />
  );
};
