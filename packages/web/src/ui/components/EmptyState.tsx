import { Fragment, ReactNode } from "react";

type Props = {
  title: string;
  subTitle?: string;
  actions?: ReactNode[];
};

export const EmptyState = ({ title, subTitle, actions }: Props) => {
  return (
    <div className=" flex h-full flex-1 flex-col items-center justify-center space-y-2">
      <span className="text-xl font-semibold">{title}</span>
      {!!subTitle && (
        <span className="w-1/3 text-center text-sm text-muted">{subTitle}</span>
      )}
      {!!actions?.length && (
        <div className="!mt-5 flex items-center space-x-3">
          {actions?.map((action, i) => <Fragment key={i}>{action}</Fragment>)}
        </div>
      )}
    </div>
  );
};
