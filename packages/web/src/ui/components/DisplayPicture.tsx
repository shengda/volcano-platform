import { Avatar } from "./Avatar.tsx";
import { AvatarSize } from "./Avatar.types.ts";
import { Button } from "./Button.tsx";
import { CameraIcon } from "@heroicons/react/24/outline";
import React, { ChangeEvent, useMemo, useRef } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  /** Image src */
  src?: string | MediaSource;
  /** On Image upload src */
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  /** On Avatar size src */
  avatarSize?: AvatarSize;
  /** Disable camera click */
  disabled?: boolean;
  /** Display picture classNames */
  classes?: {
    /** Root container className */
    root?: string;
    /** Avatar className */
    avatar?: string;
    /** Camera button className */
    camera?: string;
  };
};

export const DisplayPicture = ({
  src,
  onChange,
  classes,
  avatarSize = "xl",
  disabled,
}: Props) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const imageSrc = useMemo(
    () => (typeof src === "object" ? URL.createObjectURL(src) : src),
    [src],
  );

  const handleClick = () => {
    fileInputRef?.current?.click();
  };

  return (
    <div
      tabIndex={1}
      onClick={handleClick}
      className={twMerge("!relative h-fit w-fit cursor-pointer", classes?.root)}
    >
      <Avatar type="user" size={avatarSize} src={imageSrc} />
      <Button
        disabled={disabled}
        className={twMerge(
          "absolute bottom-0 left-9 !flex !h-8 !w-8 !items-center",
          "!justify-center rounded-full border-2 border-avatar !p-1 !ring-0",
        )}
      >
        <CameraIcon className="size-4 text-action-secondary" />
      </Button>
      <input
        ref={fileInputRef}
        className="hidden"
        type="file"
        onChange={onChange}
      />
    </div>
  );
};
