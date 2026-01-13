import { Avatar } from "./Avatar.tsx";
import { AvatarSize } from "./Avatar.types.ts";
import { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  /** User Image */
  image?: string;
  /** UserName */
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
    /** UserName className  */
    userName?: string;
    /** User detail container className  */
    detail?: string;
  };
};

export const UserInfo = ({
  image,
  name,
  metaInfo,
  avatarSize,
  classes,
}: Props) => {
  const rootClasses = twMerge("flex items-center space-x-1", classes?.root);

  return (
    <div className={rootClasses}>
      <Avatar
        className={classes?.avatar}
        src={image}
        type="user"
        size={avatarSize}
      />
      <div className={twMerge("flex flex-col space-y-1", classes?.detail)}>
        <span className={twMerge("text-sm text-body", classes?.userName)}>
          {name}
        </span>
        {metaInfo}
      </div>
    </div>
  );
};
