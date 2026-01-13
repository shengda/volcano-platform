import { CopyButton } from "../../../ui/components/CopyButton.tsx";
import { Divider, MetamaskIcon } from "../../../ui/index.ts";
import { truncate } from "../../../utils/index.ts";
import { WalletDetail } from "../../types.ts";
import { twMerge } from "tailwind-merge";

type Props = {
  /** Wallet Detail */
  walletDetail?: WalletDetail;
  truncateAddress?: boolean;
  classes?: {
    /** Root container className */
    root?: string;
    /** Title container className */
    title?: string;
    /** Address container className */
    address?: string;
    /** MetaMask container className */
    metaMask?: string;
  };
};

const commonContainerClasses = "flex items-center space-x-2";

export const WalletDetailHeader = ({
  walletDetail,
  classes,
  truncateAddress,
}: Props) => {
  const rootClasses = twMerge(
    "flex h-full flex-1 items-center space-x-4",
    classes?.root,
  );

  return (
    <div className={rootClasses}>
      <span
        className={twMerge(
          "text-lg font-semibold text-headings",
          classes?.title,
        )}
      >
        {walletDetail?.walletName}
      </span>
      <Divider variant="vertical" className="h-full" />
      <div className={twMerge(commonContainerClasses, classes?.metaMask)}>
        <MetamaskIcon className="h-5 w-5" />
        <span className="text-body">{walletDetail?.metaMaskName}</span>
      </div>
      <Divider variant="vertical" className="h-full" />
      <div className={twMerge(commonContainerClasses, classes?.address)}>
        <span className="text-body">
          {truncateAddress
            ? truncate(walletDetail?.wallerAddress ?? "")
            : walletDetail?.wallerAddress}
        </span>
        <CopyButton content={walletDetail?.wallerAddress ?? ""} />
      </div>
    </div>
  );
};
