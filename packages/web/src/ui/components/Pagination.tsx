import { Button } from "./Button.tsx";
import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { useMemo } from "react";
import { twMerge } from "tailwind-merge";

export type PaginationProps = {
  /** Total pages list */
  pages: number;
  /** Current page */
  currentPage: number;
  /** On tab click */
  onPageChange: (page: number) => void;
  classes?: {
    /** root className */
    root?: string;
    /** tab className */
    page?: string;
  };
};

const activeSimpleTabClasses = "!border-[currentColor] !text-action-primary";
const pageCtaClasses =
  "hover:bg-transparent !px-4 !pt-4 pb-0 text-sm font-medium text-[currentColor] flex items-center justify-end rounded-none focus:!ring-0";
const navigationBtnClasses =
  "hover:!bg-transparent !pb-0 h-full px-4 pt-4 text-action-tertiary hover:!text-action-tertiary-hover focus:!ring-0";

export const Pagination = ({
  pages = 0,
  currentPage = 0,
  onPageChange,
  classes,
}: Readonly<PaginationProps>) => {
  const containerClasses = twMerge(
    "w-full flex items-center justify-between border-t-2 border-secondary !h-10",
    classes?.root,
  );

  const { isPrevDisabled, isNextDisabled } = useMemo(
    () => ({
      isPrevDisabled: !pages || currentPage <= 1,
      isNextDisabled: !pages || currentPage === pages,
    }),
    [currentPage, pages],
  );

  const pagesArray = useMemo(
    () =>
      pages > 0
        ? Array(pages)
            .fill(null)
            .map((_, i) => i + 1)
        : [],
    [pages],
  );

  return (
    <div className={containerClasses}>
      <Button
        onClick={() => onPageChange(currentPage - 1)}
        className={twMerge(
          navigationBtnClasses,
          isPrevDisabled &&
            "!pointer-events-none !text-action-tertiary-disabled",
        )}
        size="sm"
        disabled={isPrevDisabled}
        variant="link"
        color="text-action-tertiary"
        LeftIcon={
          <ArrowLeftIcon className="mr-1 size-5 text-action-tertiary" />
        }
      >
        Previous
      </Button>
      <div className="flex items-center">
        {pagesArray.map((page, i) => {
          const isActive = i + 1 === currentPage;
          const ctaClasses = twMerge(
            "!relative !-top-0.5 border-t-2 h-full",
            "hover:!border-t-[currentColor] hover:!text-action-primary-hover",
            pageCtaClasses,
            isActive && activeSimpleTabClasses,
            classes?.page,
          );

          const handlePageClick = () => {
            onPageChange?.(page);
          };

          return (
            <Button
              onClick={handlePageClick}
              variant="link"
              className={ctaClasses}
            >
              {page}
            </Button>
          );
        })}
      </div>
      <Button
        onClick={() => onPageChange(currentPage + 1)}
        className={twMerge(
          navigationBtnClasses,
          isNextDisabled &&
            "!pointer-events-none !text-action-tertiary-disabled",
        )}
        size="sm"
        variant="link"
        disabled={isNextDisabled}
        RightIcon={<ArrowRightIcon className="ml-1 size-5" />}
      >
        Next
      </Button>
    </div>
  );
};
