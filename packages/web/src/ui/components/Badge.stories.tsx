import { Badge } from "./Badge";
import {
  BADGE_ROUNDINGS,
  BADGE_SIZES,
  BADGE_THEMES,
  BadgeRounding,
  BadgeSize,
  BadgeTheme,
} from "./Badge.types";
import { UserGroupIcon } from "@heroicons/react/24/solid";
import { Story } from "@ladle/react";

export const Badges: Story = (): JSX.Element => {
  return (
    <div className="grid grid-cols-8 gap-3">
      {CONFIGS.map((x: Config) => (
        <Badge
          key={x.key}
          label="Badge"
          rounding={x.rounding}
          size={x.size}
          theme={x.theme}
          RenderIcon={!x.icon ? undefined : UserGroupIcon}
          onDismiss={
            !x.dismissable
              ? undefined
              : () => {
                  // Do nothing...
                }
          }
        />
      ))}
    </div>
  );
};

type Config = Readonly<{
  key: string;
  rounding: BadgeRounding;
  size: BadgeSize;
  theme: BadgeTheme;
  icon: boolean;
  dismissable: boolean;
}>;

const CONFIGS = (() => {
  const result: Config[] = [];

  for (const rounding of BADGE_ROUNDINGS) {
    for (const theme of BADGE_THEMES) {
      for (const size of BADGE_SIZES) {
        for (const icon of [false, true]) {
          for (const dismissable of [false, true]) {
            result.push({
              key: [dismissable, icon, size, theme, rounding].join(":"),
              rounding,
              size,
              theme,
              icon,
              dismissable,
            });
          }
        }
      }
    }
  }

  return result;
})();
