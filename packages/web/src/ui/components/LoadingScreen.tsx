import { LogoIcon } from "..";
import { FC } from "react";
import { RingLoader } from "react-spinners";

export const LoadingScreen: FC = () => {
  return (
    <div className="relative flex h-screen w-screen flex-col items-center justify-center">
      <div className="absolute left-4 top-4 flex items-center">
        <LogoIcon />
      </div>
      <RingLoader color="#389be8" className="mt-4" size="70px" />
    </div>
  );
};
