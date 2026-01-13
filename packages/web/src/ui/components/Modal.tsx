import { XMarkIcon } from "@heroicons/react/16/solid";
import { FC, ReactNode, useEffect, useMemo, useRef } from "react";
import { twMerge } from "tailwind-merge";
import { tv } from "tailwind-variants";

type Props = {
  /** Is modal open */
  isOpen?: boolean;
  /** OnClose modal */
  onClose?: () => void;
  /** Modal content*/
  children?: ReactNode;
  /** Sizes of modal*/
  size?: "xs" | "sm" | "md" | "lg";
  /** Show/Hide close button*/
  showCloseButton?: boolean;
  /** modal content classes*/
  className?: string;
  /** Close modal on outside click */
  closeOnOutsideClick?: boolean;
};

function assertIsNode(e: EventTarget | null): asserts e is Node {
  if (!e || !("nodeType" in e)) {
    throw new Error(`Node expected`);
  }
}

const modal = tv({
  base: "relative top-1/2 transform -translate-y-1/2 mx-auto p-4 bg-white w-1/2 rounded-md z-50",
  variants: {
    size: {
      xs: "w-3/5 lg:1/4 xl:w-2/5",
      sm: "w-1/2",
      md: "w-3/4",
      lg: "w-full",
    },
    isClosed: {
      true: "hidden",
    },
  },
});

export const Modal: FC<Props> = ({
  isOpen,
  onClose,
  children,
  size = "sm",
  showCloseButton,
  className,
  closeOnOutsideClick = true,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(ev: MouseEvent) {
      assertIsNode(ev.target);
      if (
        ref.current &&
        !ref.current.contains(ev.target) &&
        closeOnOutsideClick
      ) {
        isOpen && onClose?.();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [ref, onClose, isOpen, closeOnOutsideClick]);

  const isModalClosed = useMemo(() => !isOpen, [isOpen]);
  const contentClasses = modal({ isClosed: isModalClosed, size, className });

  return (
    <div
      className={twMerge(
        "fixed inset-0 z-50 overflow-y-auto",
        isModalClosed && "hidden",
      )}
    >
      <div
        className={twMerge(
          "fixed inset-0 bg-black opacity-50",
          isModalClosed && "hidden",
        )}
      />
      <div ref={ref} className={contentClasses}>
        {showCloseButton && (
          <button
            className="absolute right-3 top-3"
            onClick={onClose}
            type="button"
          >
            <XMarkIcon className="h-6 w-6 fill-icon-primary" />
          </button>
        )}
        {children}
      </div>
    </div>
  );
};
