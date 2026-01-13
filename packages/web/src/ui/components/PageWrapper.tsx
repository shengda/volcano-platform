import { cn } from "../../lib/utils";
import { Card } from "./Card";
import { Header, HeaderProps } from "./Header";
import { ReactNode } from "react";
import { RiseLoader } from "react-spinners";
import { twMerge } from "tailwind-merge";

export const PageWrapper = ({
  children,
  className,
  parentClassName,
  title,
  breadcrumbs,
  actions,
  loading,
  loadingText,
}: Readonly<{
  children: ReactNode;
  className?: string;
  parentClassName?: string;
  title: HeaderProps["title"];
  breadcrumbs?: HeaderProps["breadcrumbs"];
  actions?: HeaderProps["actions"];
  loading?: boolean;
  loadingText?: string;
}>) => {
  return (
    <div
      className={twMerge(
        "max-w-screen flex h-full flex-col bg-secondary",
        parentClassName,
      )}
    >
      <Header
        title={title}
        breadcrumbs={breadcrumbs}
        loading={loading}
        actions={actions}
      />
      {loading ? (
        <Card className="flex h-screen w-full flex-col items-center justify-center bg-transparent">
          <RiseLoader color="#60a5fa" size={22} />
          <p className="mt-10 pb-20 text-lg font-semibold">
            {loadingText ?? "Loading Information..."}
          </p>
        </Card>
      ) : (
        <div
          className={cn(
            "h-full w-full flex-1 overflow-y-auto overflow-x-hidden p-3 py-10",
            className,
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
};
