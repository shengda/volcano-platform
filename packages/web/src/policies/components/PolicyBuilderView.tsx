import { SelectSafeInput } from "../../safes/components/SelectSafeInput";
import { PageWrapper } from "../../ui/components/PageWrapper";
import { PolicyBuilder } from "./PolicyBuilder";

export const PolicyBuilderView = () => {
  return (
    <PageWrapper title="Policy">
      <div className="flex w-full justify-center">
        <div className="flex w-full flex-col gap-6 md:w-4/5 lg:w-4/5 xl:w-3/5 2xl:w-2/5">
          <SelectSafeInput />
          <PolicyBuilder />
        </div>
      </div>
    </PageWrapper>
  );
};
