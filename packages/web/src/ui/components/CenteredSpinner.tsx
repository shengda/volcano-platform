import { FC } from "react";
import { RingLoader } from "react-spinners";

export const CenteredSpinner: FC = () => {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <RingLoader color="#389be8" className="mt-4" size="70px" />
    </div>
  );
};
