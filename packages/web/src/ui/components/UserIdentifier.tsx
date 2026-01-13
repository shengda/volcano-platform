import { UserAvatar, UserAvatarProps } from "..";
import { FC } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  className?: string;
  name: string;
  email: string;
  avatarProps?: UserAvatarProps;
  nameClassName?: string;
  emailClassName?: string;
};

export const UserIdentifier: FC<Props> = ({
  className,
  name,
  email,
  avatarProps,
  nameClassName,
  emailClassName,
}) => {
  return (
    <div
      className={twMerge(
        "flex items-center font-[500] text-gray-800",
        className,
      )}
    >
      <UserAvatar name={name} size="sm" {...avatarProps} />
      <div className="ml-2">
        <div className={twMerge("flex items-center", nameClassName)}>
          {name}
        </div>
        <div
          className={twMerge(
            "text-sm font-normal text-gray-600",
            emailClassName,
          )}
        >
          {email}
        </div>
      </div>
    </div>
  );
};
