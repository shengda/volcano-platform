import { AlertVariants } from "./Alert.types";
import { Button } from "./Button.tsx";
import {
  CheckIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  XCircleIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid";
import { ArrowRightIcon } from "@heroicons/react/24/solid";
import { Fragment, ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { tv } from "tailwind-variants";

type Props = {
  /** Variant of the Alert. */
  variant?: AlertVariants;
  /** Title of the Alert. */
  title?: string;
  /** Desc of the Alert. */
  desc?: ReactNode;
  /** Is it dismissible or not */
  dismissible?: boolean;
  /** Actions */
  actions?: ReactNode[];
  /** Cta title */
  cta?: string;
  /** Cta Click */
  onCtaClick?: () => void;
  classes?: {
    /** root container classes */
    root?: string;
    /** title classes  */
    title?: string;
  };
  /** Dismiss Alert */
  onDismiss?: () => void;
};

const alertRoot = tv({
  base: "rounded-lg p-4 shadow text-white flex space-x-3 border border-[currentColor]",
  variants: {
    variant: {
      [AlertVariants.ERROR]: "bg-alert-error text-error border-error",
      [AlertVariants.WARNING]: "bg-alert-warning text-warning border-warning",
      [AlertVariants.INFO]:
        "bg-alert-information text-information border-information",
      [AlertVariants.SUCCESS]: "bg-alert-success text-success border-success",
    },
  },
});

const AlertIconMap = {
  [AlertVariants.INFO]: InformationCircleIcon,
  [AlertVariants.SUCCESS]: CheckIcon,
  [AlertVariants.WARNING]: ExclamationTriangleIcon,
  [AlertVariants.ERROR]: XCircleIcon,
};

export const Alert = ({
  variant = AlertVariants.INFO,
  title,
  desc,
  actions = [],
  classes,
  dismissible,
  cta,
  onCtaClick,
  onDismiss,
}: Props) => {
  const rootClasses = alertRoot({
    variant,
    className: twMerge((!desc || !title) && "items-center", classes?.root),
  });
  const alertTitleClasses = twMerge("text-sm font-semibold", classes?.title);

  const Icon = AlertIconMap[variant as AlertVariants];

  return (
    <div className={rootClasses}>
      <Icon className="h-5 w-5" />
      <div className="flex flex-1 flex-col space-y-2">
        {!!title && <span className={alertTitleClasses}>{title}</span>}
        {!!desc && <div className="flex text-sm font-normal">{desc}</div>}
        {actions?.length > 0 && (
          <div className="flex items-center space-x-6">
            {actions.map((action, i) => (
              <Fragment key={i}>{action}</Fragment>
            ))}
          </div>
        )}
      </div>
      {(dismissible || !!cta) && (
        <div className="flex space-x-3">
          {dismissible && (
            <Button
              onClick={onDismiss}
              variant="link"
              className="border-0 !p-2.5 text-[currentColor] hover:bg-transparent focus:ring-[currentColor]"
            >
              <XMarkIcon stroke="currentColor" className="h-4 w-4" />
            </Button>
          )}
          {!!cta && (
            <Button
              onClick={onCtaClick}
              variant="link"
              className="border-0 !px-3 !py-2 text-sm font-semibold text-[currentColor] hover:bg-transparent focus:ring-2 focus:ring-[currentColor] focus:ring-opacity-50"
            >
              {cta}
              <ArrowRightIcon stroke="currentColor" className="h-4 w-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
