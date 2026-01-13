import { Logo } from "../../ui/index.ts";
import { cardClasses } from "../../utils/constants.ts";
import React, { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  /** Title of the card **/
  title: string;
  /** Sub Title of the card **/
  subTitle?: ReactNode;
  /** Content of the card **/
  children?: ReactNode;
  classes?: {
    /** Root container className **/
    root?: string;
    /** Title className **/
    title?: string;
    /** SubTitle className **/
    subTitle?: string;
  };
};

export const OnboardingCard = ({
  title,
  subTitle,
  children,
  classes,
}: Props) => {
  return (
    <div
      className={twMerge(
        "flex w-105 flex-col space-y-6 py-6",
        cardClasses,
        classes?.root,
      )}
    >
      <div className="flex flex-col items-center space-y-4">
        <Logo />
        <div className="flex flex-col space-y-2">
          <span
            className={twMerge(
              "text-center text-lg font-semibold text-headings",
              classes?.title,
            )}
          >
            {title}
          </span>
          {subTitle && (
            <span
              className={twMerge(
                "text-center text-sm text-body",
                classes?.subTitle,
              )}
            >
              {subTitle}
            </span>
          )}
        </div>
      </div>
      {children}
    </div>
  );
};
