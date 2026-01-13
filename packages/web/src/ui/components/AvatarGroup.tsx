import { Avatar } from "./Avatar";
import { AvatarSize, AvatarType } from "./Avatar.types";
import { formatNames } from "@fountain/common/src/Strings";
import { twMerge } from "tailwind-merge";

export const AvatarGroup = ({
  options,
  maxAvatarsToShow = 3,
  size = "sm",
  showNames = false,
}: Readonly<{
  options?: ReadonlyArray<{
    src?: string;
    type?: AvatarType;
    name?: string;
  }>;
  maxAvatarsToShow?: number;
  size?: AvatarSize;
  showNames?: boolean;
}>) => {
  if (!options) return null;

  return (
    <div className="relative flex items-center">
      {options.slice(0, maxAvatarsToShow).map((opt, i) => (
        <div
          key={`${opt.name}-${i}`}
          style={{
            marginLeft: i > 0 ? `-${i + getSizeToOverlap(size)}px` : 0,
          }}
        >
          <Avatar size={size} src={opt.src} type={opt.type} />
        </div>
      ))}
      <div className="flex items-center">
        {options?.length > maxAvatarsToShow && (
          <div
            style={{
              marginLeft: `-${maxAvatarsToShow + getSizeToOverlap(size)}px`,
            }}
          >
            <Avatar
              size={size}
              renderPlaceholder={() => (
                <div
                  className={twMerge(
                    "flex h-full w-full items-center justify-center bg-action-primary text-action-secondary",
                    TEXT_CLASS_NAMES[size],
                  )}
                >
                  +{options.length - maxAvatarsToShow}
                </div>
              )}
            />
          </div>
        )}
        {showNames && (
          <p className={twMerge("ml-2 text-body", TEXT_CLASS_NAMES[size])}>
            {formatNames(
              options.map((opt) => opt.name).filter(Boolean) as string[],
            )}
          </p>
        )}
      </div>
    </div>
  );
};

const TEXT_CLASS_NAMES = {
  xs: "text-2xs",
  sm: "text-xs",
  md: "text-base",
  lg: "text-lg",
  xl: "text-xl",
  "2xl": "text-2xl",
} as const satisfies Record<AvatarSize, string>;

/**
 * Get the size to overlap the avatars
 * @param size - The size of the avatar
 *
 * @returns The size to overlap the avatars
 */
const getSizeToOverlap = (size: AvatarSize) => {
  switch (size) {
    case "xs":
      return 5;
    case "sm":
      return 6;
    case "md":
      return 8;
    case "lg":
      return 12;
    case "xl":
      return 16;
    case "2xl":
      return 20;
  }
};
