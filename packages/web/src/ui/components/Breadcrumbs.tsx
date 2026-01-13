import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { LinkOrganization } from "../../organization/index.ts";
import { Item } from "./Breadcrumbs.types.tsx";
import { ChevronRightIcon } from "@heroicons/react/16/solid";
import { ArrowLeftIcon } from "@heroicons/react/24/solid";
import { Fragment } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  classes?: {
    /** Breadcrumbs item className **/
    item: string;
    /** Breadcrumbs container className **/
    root: string;
  };
  /** Breadcrumbs items **/
  items: Item[];
  loading?: boolean;
};

const activePointerClasses =
  "pointer-events-none cursor-default text-action-tertiary-hover";

export const Breadcrumbs = ({ classes, items, loading }: Readonly<Props>) => {
  const containerClasses = twMerge(
    "flex items-center space-x-3",
    classes?.root,
  );

  if (loading) {
    return <Skeleton className="h-8 w-52" />;
  }

  return (
    <div className={containerClasses}>
      {items.map((item, index) => {
        const isLastItem = index === items?.length - 1;

        return (
          <Fragment key={item?.title}>
            <LinkOrganization
              className={twMerge(
                "inline-flex items-center align-middle text-base font-medium text-action-tertiary hover:text-inherit",
                isLastItem && activePointerClasses,
                classes?.item,
              )}
              to={item?.link}
            >
              {index === 0 && items.length > 0 && (
                <ArrowLeftIcon className="mr-2 inline h-4 w-4" />
              )}
              <span className="group-hover:text-black">{item?.title}</span>
            </LinkOrganization>
            {!isLastItem && (
              <ChevronRightIcon className="h-4 w-4 text-action-tertiary" />
            )}
          </Fragment>
        );
      })}
    </div>
  );
};
