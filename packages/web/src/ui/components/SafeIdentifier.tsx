import { SafeIcon } from "..";
import { truncate } from "../../utils";
import { CopyButton } from "./CopyButton";
import { FC } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  className?: string;
  name: string;
  address: string;
  withCopy?: boolean;
};

export const SafeIdentifier: FC<Props> = ({
  className,
  name,
  address,
  withCopy = true,
}) => {
  return (
    <div className="flex items-center">
      <div
        className={twMerge(
          "flex items-center rounded-full bg-blue-50 p-2",
          className,
        )}
      >
        <SafeIcon className="h-5 w-5" />
      </div>
      <div className="ml-2">
        <div className="flex items-center text-sm font-[500] text-gray-800">
          {name}
        </div>
        <div className="text-sm font-normal text-gray-600">
          {truncate(address)}
          {withCopy && <CopyButton content={address} />}
        </div>
      </div>
    </div>
  );
};
