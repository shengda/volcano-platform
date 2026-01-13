import { useOrganization } from "..";
import { LoadingScreen } from "../../ui";
import { Sidebar } from "../../ui/components/Sidebar";
import { FC, PropsWithChildren } from "react";
import { Navigate, Outlet } from "react-router-dom";

export const OrganizationProvider: FC<PropsWithChildren> = () => {
  const { orgId, loading, called } = useOrganization();

  if (!loading && !orgId && called) return <Navigate replace to="/" />;
  return loading ? (
    <LoadingScreen />
  ) : (
    <div className="flex h-screen">
      <div className="block w-[280px]">
        <Sidebar />
      </div>
      <div className="flex h-screen w-full flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  );
};
