import { EthereumIcon } from "../assets/EthereumIcon.tsx";
import { Avatar } from "./Avatar.tsx";
import { AvatarSize } from "./Avatar.types.ts";
import { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  /** Network Icon */
  image?: string;
  /** Network Name */
  name: string;
  /** Meta Info */
  metaInfo?: ReactNode;
  /** Size of user image */
  avatarSize?: AvatarSize;
  classes?: {
    /** Root container className  */
    root?: string;
    /** Avatar className  */
    avatar?: string;
    /** Network Name className  */
    networkName?: string;
    /** Network container className  */
    detail?: string;
  };
};

export const NetworkInfo = ({
  image,
  name,
  metaInfo,
  avatarSize = "xs",
  classes,
}: Props) => {
  const rootClasses = twMerge("flex items-center space-x-1", classes?.root);

  return (
    <div className={rootClasses}>
      <Avatar
        className={classes?.avatar}
        src={image}
        type="asset"
        size={avatarSize}
        renderPlaceholder={() => <EthereumIcon className="size-4" />}
      />
      <div className={twMerge("flex flex-col space-y-1", classes?.detail)}>
        <span className={twMerge("text-sm text-body", classes?.networkName)}>
          {name}
        </span>
        {metaInfo}
      </div>
    </div>
  );
};
