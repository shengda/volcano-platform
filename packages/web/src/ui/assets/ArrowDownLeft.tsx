import React, { FC } from "react";

export const ArrowDownLeft: FC<React.SVGProps<SVGGElement>> = ({
  className,
}) => {
  return (
    <svg
      width="17"
      height="16"
      viewBox="0 0 17 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.2803 4.21967C12.5732 4.51256 12.5732 4.98744 12.2803 5.28033L7.06066 10.5H10.75C11.1642 10.5 11.5 10.8358 11.5 11.25C11.5 11.6642 11.1642 12 10.75 12H5.25C4.83579 12 4.5 11.6642 4.5 11.25V5.75C4.5 5.33579 4.83579 5 5.25 5C5.66421 5 6 5.33579 6 5.75V9.43934L11.2197 4.21967C11.5126 3.92678 11.9874 3.92678 12.2803 4.21967Z"
        fill="#086600"
      />
    </svg>
  );
};
