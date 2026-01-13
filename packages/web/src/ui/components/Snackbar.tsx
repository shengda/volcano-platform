import { CloseIcon } from "..";
import React, { useEffect, useState } from "react";
import { tv } from "tailwind-variants";

interface SnackbarProps {
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  children?: React.ReactNode;
  duration?: number;
  open?: boolean;
  className?: string;
}

const snackbar = tv({
  base: "fixed",
  variants: {
    position: {
      "top-left": "top-3 left-3",
      "top-right": "top-3 right-3",
      "bottom-left": "bottom-3 left-3",
      "bottom-right": "bottom-3 right-3",
    },
  },
});

export const Snackbar: React.FC<SnackbarProps> = ({
  position = "bottom-right",
  children,
  duration = 9000,
  open,
  className,
}) => {
  const [visible, setVisible] = useState(open);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (open) {
        setVisible(false);
      }
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, open]);

  useEffect(() => {
    setVisible(open);
  }, [open]);

  const classNames = snackbar({ position, className });

  return (
    <>
      {visible && (
        <div className={classNames}>
          <button
            className="absolute right-2 top-3"
            onClick={() => setVisible(!visible)}
          >
            <CloseIcon stroke="white" />
          </button>
          {children}
        </div>
      )}
    </>
  );
};
