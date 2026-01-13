import { Avatar } from "./Avatar";
import {
  AVATAR_SIZES,
  AVATAR_TYPE,
  AvatarSize,
  AvatarType,
} from "./Avatar.types";
import { Story } from "@ladle/react";

export const AvatarStory: Story = () => {
  return (
    <div className="grid grid-cols-6 gap-2 bg-gray-100 p-10">
      {CONFIG.map((config) => {
        return (
          <Avatar
            src={config.src}
            key={config.key}
            size={config.size}
            type={config.type}
          />
        );
      })}
    </div>
  );
};

const avatarSrc =
  "https://www.gravatar.com/avatar/205e460b479e2e5b48aec07710c08d50";
const assetSrc =
  "https://icons.iconarchive.com/icons/cjdowner/cryptocurrency-flat/512/Ethereum-ETH-icon.png";
type Config = Readonly<{
  src?: string;
  size?: AvatarSize;
  type?: AvatarType;
  key: string;
}>;
const CONFIG = (() => {
  const result: Config[] = [];

  for (const type of AVATAR_TYPE) {
    for (const showPlaceholder of [true, false]) {
      for (const size of AVATAR_SIZES) {
        result.push({
          src: !showPlaceholder
            ? undefined
            : type === "asset"
              ? assetSrc
              : avatarSrc,
          size,
          type,
          key: [type, size].join("-"),
        });
      }
    }
  }

  return result;
})();
