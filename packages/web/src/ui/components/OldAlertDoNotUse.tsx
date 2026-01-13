import { CloseIcon, ErrorIcon, InfoIcon, WarningIcon } from "..";
import { CheckCircleIcon } from "@heroicons/react/16/solid";
import React, { ReactNode, useMemo } from "react";
import { tv } from "tailwind-variants";

export type OldAlertDoNotUseTypeProp = "error" | "warning" | "info" | "success";
interface AlertProps {
  type?: OldAlertDoNotUseTypeProp;
  message?: ReactNode;
  className?: string;
  title?: string;
  children?: ReactNode;
  onClose?: () => void;
  showCloseButton?: boolean;
}

const alert = tv({
  base: "rounded-xl p-4 px-6 shadow text-white flex items-center justify-between",
  variants: {
    type: {
      error: "bg-red-50 text-red-900 border-red-100 border",
      warning: "bg-yellow-50 text-yellow-900 border-yellow-100 border",
      info: "bg-blue-50 text-blue-900 border-blue-100 border",
      success: "bg-green-50 text-green-900 border-green-100 border",
    },
  },
});

/**
 * @deprecated
 *
 * This component is deprecated and should not be used.
 */
export const OldAlertDoNotUse: React.FC<AlertProps> = ({
  type = "success",
  message,
  className,
  title,
  children,
  onClose,
  showCloseButton,
}) => {
  const classNames = alert({ type, className });

  const icon = useMemo(() => {
    if (type === "info") return <InfoIcon fill="#0083F9" className="h-5 w-5" />;
    else if (type === "warning") return <WarningIcon className="h-5 w-5" />;
    else if (type === "success") return <CheckCircleIcon className="h-5 w-5" />;
    return <ErrorIcon className="h-5 w-5" />;
  }, [type]);

  return (
    <div className={classNames}>
      <div className="flex items-center gap-2">
        {icon}
        {children ? (
          children
        ) : (
          <div>
            {title && <p className="text-[14px] font-semibold">{title}</p>}
            <p className="text-[14px]">{message}</p>
          </div>
        )}
      </div>
      {showCloseButton && (
        <button onClick={onClose}>
          <CloseIcon className="h-3 w-3" />
        </button>
      )}
    </div>
  );
};
