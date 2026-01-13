import { LinkOrganization } from "../../organization";
import React, { ReactNode } from "react";
import { Link, LinkProps } from "react-router-dom";
import { twMerge } from "tailwind-merge";

/** Configures a Tab, to be rendered by the `OldTabsDoNotUse` component. */
export type Tab<TabIdT extends string> =
  | RadioTab<TabIdT>
  | LinkTab
  | OrganizationLinkTab;

export type RadioTab<TabIdT extends string> = CommonTabWith<
  Readonly<{
    kind: "RadioTab";

    /**
     * The ID of this tab, which will be given back to the parent component when
     * the user activates this tab.
     */
    id: TabIdT;

    /**
     * If `true`, will render this tab as greyed-out, and will not allow the user
     * to activate this tab.
     */
    disabled?: boolean;
  }>
>;

export type LinkTab = CommonTabWith<
  Readonly<{
    kind: "LinkTab";

    /**
     * The resource that will be linked to.
     *
     * NOTE: If linking to an organization's resource, prefer the
     * `OrganizationLinkTab` variant.
     */
    to: LinkProps["to"];
  }>
>;

export type OrganizationLinkTab = CommonTabWith<
  Readonly<{
    kind: "OrganizationLinkTab";

    /**
     * The resource that will be linked to.
     *
     * NOTE: This is scoped to the current organzation. If you'd like a more
     * flexible link, use the `LinkTab` variant.
     */
    to: LinkProps["to"];
  }>
>;

type CommonTabWith<T> = T &
  Readonly<{
    /** The tab's label, shown to the user. */
    label: string | ReactNode;

    /** If specified, renders this icon to the left of the tab's label. */
    icon?: React.ReactElement;
  }>;

/**
 * Renders the given `tabs` in a flex row, showing the tab with `id` as
 * active.
 *
 * When the user clicks on a tab, the tab's `id` is emitted via the
 * `onChange` handler.
 */

/**
 * @deprecated
 * @description This component is deprecated, please use the new Tabs component instead.
 */

export function OldTabsDoNotUse<const TabIdT extends string>({
  tabs,
  onChange,
  id,
}: Readonly<{
  /** The tabs to render .*/
  tabs: readonly Tab<TabIdT>[];

  /** The `id` of the currently selected tab. */
  id?: string;

  /** Fires whenever the user activates the tab with ID `selectedTab`. */
  onChange?: (selectedTab: TabIdT) => void;
}>): JSX.Element {
  return (
    <div className="flex items-center gap-3">
      {tabs?.map((tab) => {
        switch (tab.kind) {
          case "RadioTab": {
            return (
              <button
                key={tab.id}
                className={twMerge(
                  "relative flex cursor-pointer items-center justify-center gap-2 rounded-lg p-2 text-[14px] font-[500] text-gray-500 hover:bg-gray-50",
                  id === tab.id &&
                    " rounded-lg border border-[#D5E0F6] bg-[#F7FBFF] text-[#0083F9] shadow",
                  tab.disabled &&
                    "cursor-not-allowed bg-gray-100 text-gray-400 hover:bg-gray-100",
                )}
                onClick={() => !tab.disabled && onChange?.(tab.id)}
              >
                {tab.icon && (
                  <TabIcon
                    icon={tab.icon}
                    isActive={id === tab.id}
                    isDisabled={tab.disabled}
                  />
                )}
                {tab.label}
              </button>
            );
          }
          case "OrganizationLinkTab":
            return (
              <LinkOrganization
                className="relative flex cursor-pointer items-center justify-center gap-2 rounded-lg p-2 text-[14px] font-[500] text-gray-500 hover:bg-gray-50"
                to={tab.to}
              >
                {tab.icon && <TabIcon icon={tab.icon} isActive={false} />}
                {tab.label}
              </LinkOrganization>
            );
          case "LinkTab": {
            return (
              <Link
                className="relative flex cursor-pointer items-center justify-center gap-2 rounded-lg p-2 text-[14px] font-[500] text-gray-500 hover:bg-gray-50"
                to={tab.to}
              >
                {tab.icon && <TabIcon icon={tab.icon} isActive={false} />}
                {tab.label}
              </Link>
            );
          }
        }
      })}
    </div>
  );
}

function TabIcon({
  icon,
  isActive,
  isDisabled,
}: Readonly<{
  icon: React.ReactElement;
  isActive: boolean;
  isDisabled?: boolean;
}>): JSX.Element {
  return (
    <>
      {React.Children.map(icon, (child: React.ReactElement) =>
        React.cloneElement(child, {
          stroke: isDisabled ? "#9ca3af" : isActive ? "#0083F9" : "#7D8DAC",
          fill: isDisabled ? "#9ca3af" : isActive ? "#0083F9" : "#7D8DAC",
        }),
      )}
    </>
  );
}
