import { WalletHeader } from "../../wallet/components/WalletHeader.tsx";
import { Breadcrumbs } from "./Breadcrumbs.tsx";
import { Item } from "./Breadcrumbs.types.tsx";
import { Divider } from "./Divider.tsx";
import { Fragment, ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export type HeaderProps = {
  /** Styling Dictionary **/
  classes?: {
    /** Container className **/
    root?: string;
    /** Title className **/
    title?: string;
    /** Breadcrumbs container **/
    breadcrumbRoot?: string;
    /** Breadcrumbs item **/
    breadcrumbItem?: string;
  };
  /** Title for the header **/
  title?: string;
  /** Breadcrumbs list **/
  breadcrumbs?: Item[];
  loading?: boolean;
  /** Actions for the header (right aligned) **/
  actions?: ReactNode[];
};

export const Header = ({
  title,
  breadcrumbs = [],
  loading,
  actions = [],
  classes,
}: Readonly<HeaderProps>) => {
  const containerClasses = twMerge(
    "flex items-center justify-between space-x-3 py-4 px-5 shadow-md bg-white z-10",
    classes?.root,
  );
  const titleClasses = twMerge(
    "flex-1 text-base font-medium text-action-tertiary-hover",
    classes?.title,
  );

  return (
    <div className={containerClasses}>
      <div className="flex h-9 items-center space-x-3">
        {!!title && <span className={titleClasses}>{title}</span>}
        {breadcrumbs.length > 0 && (
          <Breadcrumbs items={breadcrumbs} loading={loading} />
        )}
      </div>
      <div className="flex flex-row items-center gap-2">
        {actions.length > 0 && (
          <div className="flex items-center space-x-3">
            {actions.map((action, i) => (
              <Fragment key={i}>{action}</Fragment>
            ))}
            <Divider variant="vertical" />
          </div>
        )}
        <WalletHeader />
      </div>
    </div>
  );
};
