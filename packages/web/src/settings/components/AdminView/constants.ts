import { UserProfileView } from "../UserProfileView.tsx";
import { ApiKeys } from "./ApiKeys.tsx";
import { Company } from "./Company.tsx";
import { Integrations } from "./Integrations.tsx";
import {
  BuildingOffice2Icon,
  Cog6ToothIcon,
  IdentificationIcon,
  KeyIcon,
} from "@heroicons/react/24/outline";
import { FunctionComponent } from "react";

export const adminSettingsTab = [
  {
    label: "Profile",
    Icon: IdentificationIcon,
  },
  {
    label: "Company",
    Icon: BuildingOffice2Icon,
  },
  {
    label: "Integrations",
    Icon: Cog6ToothIcon,
  },
  {
    label: "API Keys",
    Icon: KeyIcon,
  },
];
export const adminViewTabsContentMap: Record<number, FunctionComponent> = {
  0: UserProfileView,
  1: Company,
  2: Integrations,
  3: ApiKeys,
};
