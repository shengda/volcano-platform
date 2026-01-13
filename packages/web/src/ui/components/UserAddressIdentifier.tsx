import { Skeleton } from "../../components/ui/Skeleton";
import { truncate } from "../../utils";
import { Avatar } from "./Avatar";
import { AvatarSize, AvatarType } from "./Avatar.types";
import { Tooltip } from "./Tooltip";
import { ALLOW_ALL_ADDRESS } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { twMerge } from "tailwind-merge";

export const UserAddressIdentifier = ({
  address,
  loading,
  name,
  picture,
  type,
  variant = "inline",
  size = "sm",
  userName,
  showAddress = true,
}: Readonly<{
  address: Address | string;
  name: string;
  loading?: boolean;
  picture?: string;
  type?: AvatarType;
  size?: AvatarSize;
  variant?: "inline" | "block";
  userName?: string;
  showAddress?: boolean;
}>) => {
  if (loading) {
    return <Skeleton className="h-6 w-40" />;
  }
  if (variant === "block") {
    return (
      <div className="flex items-center gap-2xs">
        <Avatar src={picture} size={size} type={type} />
        <div>
          <Tooltip title={address}>
            <p className="mb-3xs text-sm text-body">{name}</p>
          </Tooltip>
          {showAddress && (
            <p className="text-xs font-medium text-muted">
              {truncate(address)}
            </p>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2xs">
      {address === ALLOW_ALL_ADDRESS ? (
        <p className="border-primary pr-2xs text-sm !font-medium leading-none text-body">
          All addresses allowed
        </p>
      ) : (
        <>
          <Avatar src={picture} size={size} type={type} />
          {!!userName && (
            <div className="h-max border-r border-primary pr-2xs">
              <p className="text-sm !font-normal leading-none text-body">
                {userName}
              </p>
            </div>
          )}
          <Tooltip title={address}>
            <p
              className={twMerge(
                "border-primary pr-2xs text-sm !font-medium leading-none text-body",
                showAddress && "border-r",
              )}
            >
              {name}
            </p>
          </Tooltip>
          {showAddress && (
            <p className="text-sm font-normal text-body">{truncate(address)}</p>
          )}
        </>
      )}
    </div>
  );
};
