import { FC } from "react";

export const CloseIcon: FC<React.SVGProps<SVGGElement>> = ({
  className,
  stroke = "#23263E",
}) => {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M12.8333 1.16669L1.16663 12.8334M1.16663 1.16669L12.8333 12.8334"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
