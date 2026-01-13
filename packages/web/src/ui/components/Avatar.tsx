import { SafeIcon } from "../assets";
import { OpenBookIcon } from "../assets/OpenBookIcon";
import { AvatarSize, AvatarType } from "./Avatar.types";
import { UserIcon, UsersIcon } from "@heroicons/react/16/solid";
import { QuestionMarkCircleIcon } from "@heroicons/react/24/solid";
import { useMemo, useState } from "react";
import { twMerge } from "tailwind-merge";

const Placeholder = ({ type }: { type: AvatarType }) => {
  if (type === "user") {
    return (
      <div className="flex h-full w-full items-center justify-center bg-secondary text-gray-300">
        <UserIcon />
      </div>
    );
  }
  if (type === "safe") {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gray-50">
        <SafeIcon className="h-4 w-4 " />
      </div>
    );
  }
  if (type === "external-wallet") {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gray-50">
        <OpenBookIcon className="h-4 w-4 text-icon-information" />
      </div>
    );
  }

  if (type === "wallet-group") {
    return (
      <div className="flex h-full w-full items-center justify-center bg-secondary text-gray-300">
        <UsersIcon />
      </div>
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center bg-violet-500 text-gray-300">
      <QuestionMarkCircleIcon className="fill-violet-100" />
    </div>
  );
};

export const Avatar = ({
  size = "sm",
  type = "user",
  src,
  className,
  renderPlaceholder = () => <Placeholder type={type} />,
}: Readonly<{
  src?: string;
  size?: AvatarSize;
  type?: AvatarType;
  className?: string;
  renderPlaceholder?: () => JSX.Element;
}>) => {
  const [hasImageLoaded, setHasImageLoaded] = useState<boolean>(true);

  const hasValidImage = useMemo(
    () => hasImageLoaded && src,
    [hasImageLoaded, src],
  );

  return (
    <div
      className={twMerge(
        "overflow-hidden rounded-full border-2 border-avatar",
        SIZE_CLASS_NAMES[size],
        className,
      )}
    >
      {!hasValidImage && renderPlaceholder()}
      {hasValidImage && (
        <img src={src} alt="avatar" onError={() => setHasImageLoaded(false)} />
      )}
    </div>
  );
};

const SIZE_CLASS_NAMES = {
  xs: "w-5 h-5",
  sm: "w-6 h-6",
  md: "w-8 h-8",
  lg: "w-12 h-12",
  xl: "w-14 h-14",
  "2xl": "w-16 h-16",
} as const satisfies Record<AvatarSize, string>;
