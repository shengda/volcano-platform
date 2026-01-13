import { PageWrapper } from "../ui/components/PageWrapper.tsx";
import { useQueryParams } from "../utils/index.ts";
import { AdminView } from "./components/AdminView/index.tsx";
import { UserProfileView } from "./components/UserProfileView.tsx";

export const SettingsView = () => {
  /* TODO: logic to identify admin */
  const isAdmin = true;
  const params = useQueryParams();
  const tabIndex = params.get("tabIndex");

  return (
    <PageWrapper title="Settings">
      <div className="mx-auto flex w-2/3 flex-1 flex-col space-y-5 py-5">
        {!isAdmin && <UserProfileView />}
        {isAdmin && (
          <AdminView initTabIndex={tabIndex ? Number(tabIndex) : undefined} />
        )}
      </div>
    </PageWrapper>
  );
};
