import { ComponentType } from "react";

export enum TabVariants {
  OUTLINED = "outlined",
  CONTAINED = "contained",
}

export type Tab = {
  label: string;
  Icon?: ComponentType<{ className?: string }>;
  count?: number;
  disabled?: boolean;
};
