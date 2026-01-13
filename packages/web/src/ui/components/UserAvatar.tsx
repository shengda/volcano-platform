import { getRandomColorByName } from "../../utils";
import React from "react";
import { twMerge } from "tailwind-merge";
import { tv } from "tailwind-variants";

export interface UserAvatarProps {
  src?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  name?: string;
  className?: string;
  style?: React.CSSProperties;
  textClassName?: string;
}

const userAvatar = tv({
  base: "relative inline-block  flex items-center justify-center overflow-hidden rounded-full border object-cover shadow",
  variants: {
    size: {
      xs: "w-4 h-4",
      sm: "w-7 h-7",
      md: "w-10 h-10",
      lg: "w-14 h-14",
      xl: "w-16 h-16",
    },
    bg: {
      "red-400": "bg-red-400",
      "yellow-400": "bg-yellow-400",
      "blue-400": "bg-blue-400",
      "gray-400": "bg-gray-400",
      "orange-400": "bg-orange-400",
      "": "bg-gray-100",
    },
    isEmpty: {
      true: "bg-gray-100",
    },
  },
});

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  size = "md",
  name,
  className,
  style,
  textClassName,
}) => {
  const nameColor = getRandomColorByName(name ?? "");

  const classNames = userAvatar({
    size,
    className,
    bg: nameColor,
    isEmpty: name?.length === 0,
  });
  return (
    <div className={twMerge(classNames)} style={style}>
      {src ? (
        <img src={src} alt="User Avatar" className="h-full w-full" />
      ) : (
        <p
          className={twMerge(
            "text-sm uppercase text-white",
            size === "xs" && "text-xs",
            textClassName,
          )}
        >
          {name?.split(" ")[0]?.charAt(0)}
          {size !== "xs" ? name?.split(" ")[1]?.charAt(0) : ""}
        </p>
      )}
    </div>
  );
};
