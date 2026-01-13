import React, { FC } from "react";

export const EthereumIcon: FC<React.SVGProps<SVGGElement>> = ({
  className,
}) => {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 34 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect
        x="0.55"
        y="0.55"
        width="32.9"
        height="32.9"
        rx="16.45"
        stroke="white"
        strokeWidth="0.9"
      />
      <circle cx="17" cy="17" r="16" fill="#7A57DD" />
      <path
        d="M17.1466 14.2217V6.33301L10.5996 17.1974L17.1466 14.2217Z"
        fill="white"
      />
      <path
        d="M17.1466 21.0684V14.2217L10.5996 17.1974L17.1466 21.0684ZM17.1466 14.2217L23.6949 17.1974L17.1466 6.33301V14.2217Z"
        fill="#A5A9C4"
      />
      <path
        d="M17.1465 14.2217V21.0683L23.6947 17.1974L17.1465 14.2217Z"
        fill="#7277A5"
      />
      <path
        d="M17.1466 22.309L10.5996 18.4404L17.1466 27.6672V22.309Z"
        fill="white"
      />
      <path
        d="M23.6984 18.4404L17.1465 22.309V27.6672L23.6984 18.4404Z"
        fill="#A5A9C4"
      />
    </svg>
  );
};
