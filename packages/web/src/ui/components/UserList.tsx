import { UserAvatar, UserAvatarProps } from ".";
import { OldTooltipDoNotUse } from "./OldTooltipDoNotUse";
import React, { FC } from "react";

type Props = {
  users: ReadonlyArray<{ name?: string; image?: string; id: string }>;
  avatarProps?: UserAvatarProps;
};

export const UserList: FC<Props> = ({ users, avatarProps }) => {
  return (
    <div className="relative flex items-center">
      {users.map((user, i) => (
        <div
          key={user.id}
          style={{
            marginLeft: i > 0 ? `-${i + 10}px` : 0,
          }}
          data-tooltip-id="user-info-tooltip"
        >
          <UserAvatar
            size="sm"
            name={user.name}
            src={user.image}
            key={user.id}
            {...avatarProps}
          />

          <OldTooltipDoNotUse id="user-info-tooltip" content={user.name} />
        </div>
      ))}
    </div>
  );
};
