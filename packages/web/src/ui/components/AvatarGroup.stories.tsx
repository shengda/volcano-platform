import {
  AVATAR_SIZES,
  AVATAR_TYPE,
  AvatarSize,
  AvatarType,
} from "./Avatar.types";
import { AvatarGroup } from "./AvatarGroup";
import { Story } from "@ladle/react";

export const AvatarStory: Story = () => {
  return (
    <div className="grid grid-cols-3 gap-2 bg-gray-100 p-10">
      {CONFIG.map((config) => {
        return (
          <AvatarGroup
            options={[
              { src: config.src, type: config.type, name: randomName() },
              { src: config.src, type: config.type, name: randomName() },
              { src: config.src, type: config.type, name: randomName() },
              { src: config.src, type: config.type, name: randomName() },
              { src: config.src, type: config.type, name: randomName() },
              { src: config.src, type: config.type, name: randomName() },
            ]}
            key={config.key}
            size={config.size}
            maxAvatarsToShow={4}
            showNames={config.showNames}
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

const randomName = () => {
  const names = [
    "Alic",
    "Bo",
    "Charli",
    "Davi",
    "Ev",
    "Fran",
    "Grac",
    "Heid",
    "Iva",
    "Jud",
    "Kevi",
    "Lind",
    "Mallor",
    "Nia",
    "Osca",
    "Pegg",
    "Quenti",
    "Rome",
    "Su",
    "Tren",
    "Ursul",
    "Victo",
    "Walte",
    "Xavie",
    "Yvonn",
    "Zan",
  ];
  return names[Math.floor(Math.random() * names.length)];
};
type Config = Readonly<{
  src?: string;
  size?: AvatarSize;
  type?: AvatarType;
  showNames?: boolean;
  key: string;
}>;
const CONFIG = (() => {
  const result: Config[] = [];

  for (const size of AVATAR_SIZES) {
    for (const type of AVATAR_TYPE) {
      for (const showNames of [true, false]) {
        result.push({
          src: type === "asset" ? assetSrc : avatarSrc,
          size,
          type,
          showNames,
          key: [type, size, showNames].join("-"),
        });
      }
    }
  }

  return result;
})();
