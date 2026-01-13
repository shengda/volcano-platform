import { ComponentType } from "react";

export type NavItem = {
  title: string;
  Icon: ComponentType<{ className?: string }>;
  path: string;
  count?: number;
  disabled?: boolean;
};
