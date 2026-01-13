import { FC } from "react";

export const EditIcon: FC<React.SVGProps<SVGGElement>> = ({
  fill = "#0083F9",
  width = "20",
}) => {
  return (
    <svg
      width={width}
      height={width}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.69338 14.7628L1.43159 17.9173C1.26833 18.3254 1.67337 18.7304 2.08153 18.5672L5.236 17.3054C5.73896 17.1042 6.19582 16.803 6.57886 16.4199L17.498 5.5012C18.3265 4.67278 18.3265 3.32963 17.498 2.5012C16.6696 1.67278 15.3265 1.67277 14.498 2.5012L3.57886 13.4199C3.19582 13.803 2.89457 14.2598 2.69338 14.7628Z"
        fill={fill}
      />
    </svg>
  );
};
