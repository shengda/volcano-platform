import React, { useEffect, useRef, useState } from "react";

type MenuProps = {
  children?: React.ReactNode;
  trigger: React.ReactElement;
  closeMenu?: boolean;
};

function assertIsNode(e: EventTarget | null): asserts e is Node {
  if (!e || !("nodeType" in e)) {
    throw new Error(`Node expected`);
  }
}

export const Menu: React.FC<MenuProps> = ({ children, trigger, closeMenu }) => {
  const [open, setOpen] = useState<boolean | undefined>(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const modifiedTrigger = React.Children.map(
    trigger,
    (child: React.ReactElement) => {
      return React.cloneElement(child, { onClick: () => setOpen(!open) });
    },
  );

  useEffect(() => {
    function handleClickOutside(ev: MouseEvent) {
      assertIsNode(ev.target);
      if (menuRef.current && !menuRef.current.contains(ev.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuRef]);

  useEffect(() => {
    if (closeMenu) {
      setOpen(false);
    }
  }, [closeMenu]);

  return (
    <div className="relative" ref={menuRef}>
      {modifiedTrigger}
      {open && (
        <div className="absolute right-0 z-50 mt-3 flex items-center justify-center">
          <div className="rounded-lg border border-solid border-gray-200 bg-white p-3 shadow">
            {children}
          </div>
        </div>
      )}
    </div>
  );
};
