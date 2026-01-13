import { FC } from "react";

export const UserIcon: FC<React.SVGProps<SVGGElement>> = ({
  className,
  fill = "#7D8DAC",
}) => {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M5.99902 6C7.65588 6 8.99902 4.65685 8.99902 3C8.99902 1.34315 7.65588 0 5.99902 0C4.34217 0 2.99902 1.34315 2.99902 3C2.99902 4.65685 4.34217 6 5.99902 6Z"
        fill={fill}
      />
      <path
        d="M10.7337 12C11.3521 12 11.8265 11.439 11.606 10.8613C10.7445 8.60363 8.55874 7 5.99844 7C3.43815 7 1.2524 8.60363 0.390841 10.8613C0.170364 11.439 0.644773 12 1.26315 12H10.7337Z"
        fill={fill}
      />
    </svg>
  );
};
