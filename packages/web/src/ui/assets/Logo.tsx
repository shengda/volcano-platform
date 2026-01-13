import { FC } from "react";

export const Logo: FC<React.SVGProps<SVGGElement>> = ({ className }) => {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 30 18"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient
          id="paint0_radial_3155_347157"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(27.121 1.38176) rotate(142.804) scale(100.583 105.48)"
        >
          <stop stop-color="#0688F8" />
          <stop offset="1" stop-color="#273A81" />
        </radialGradient>
      </defs>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M29.0202 0.560059L26.1732 5.63524H15.905C13.1116 5.63524 10.8547 3.35347 10.8862 0.560059H29.0202ZM0.67041 17.4401C3.94106 11.6103 10.1056 8.00024 16.7913 8.00024H24.8464L23.8088 9.85167C18.7393 10.5192 14.1604 13.2676 11.1853 17.4401H0.67041Z"
        fill="url(#paint0_radial_3155_347157)"
        transform="matrix(1, 0, 0, 1, -8.881784197001252e-16, 0)"
      />
    </svg>
  );
};
