import { Divider } from "../../ui";
import { Fragment, ReactNode, useMemo } from "react";
import { twMerge } from "tailwind-merge";

export const HeaderInformation = ({
  data,
  classes,
  actions,
}: Readonly<{
  /** Data to show in header */
  data: ReadonlyArray<{ label?: string; value: ReactNode }>;
  classes?: {
    /** Root container className */
    root?: string;
    /** Details container className */
    details?: string;
    /** Label container className */
    label?: string;
    /** Actions container className */
    actions?: string;
  };
  /** Actions for the safe header (right aligned) **/
  actions?: ReactNode[];
}>) => {
  const rootContainerClasses = useMemo(
    () =>
      twMerge(
        "max-h-21 flex h-full items-center space-x-3 rounded-md bg-white p-5",
        classes?.root,
      ),
    [classes?.root],
  );

  const detailContainerClasses = useMemo(
    () =>
      twMerge(
        "min-w-max flex-1 flex flex-col space-y-1 px-3",
        classes?.details,
      ),
    [classes?.details],
  );

  const labelClasses = useMemo(
    () => twMerge("text-xs font-medium text-muted", classes?.label),
    [classes?.label],
  );

  return (
    <div className={rootContainerClasses}>
      {data?.map(({ label, value }, i) => {
        const isFirstEle = i === 0;
        return (
          <Fragment key={label ?? i}>
            {!isFirstEle && <Divider variant="vertical" />}
            <div className={detailContainerClasses}>
              {!!label && <span className={labelClasses}>{label}</span>}
              {value}
            </div>
          </Fragment>
        );
      })}
      {!!actions?.length && (
        <div
          className={twMerge("flex items-center space-x-3", classes?.actions)}
        >
          {actions?.map((action, i) => <Fragment key={i}>{action}</Fragment>)}
        </div>
      )}
    </div>
  );
};
