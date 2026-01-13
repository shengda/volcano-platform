import { Badge, Button } from "../../ui/index.ts";
import { noop } from "../../utils/hooks/helper.ts";
import { SignUpDetails } from "../types.ts";
import { OnboardingCard } from "./OnboardingCard.tsx";
import React, { useMemo } from "react";

type Props = {
  signUpDetails: SignUpDetails;
};

export const ConfirmDetails = ({ signUpDetails }: Props) => {
  const details = useMemo(
    () => [
      {
        label: "Admin",
        value: (
          <div className="flex flex-wrap justify-end gap-x-4 gap-y-2">
            {signUpDetails?.admins.map((email) => (
              <Badge key={email} label={email} size="sm" />
            ))}
          </div>
        ),
      },
      {
        label: "Manager",
        value: <Badge label={signUpDetails?.manager} size="sm" />,
      },
      {
        label: "User",
        value: <Badge label={signUpDetails?.user} size="sm" />,
      },
    ],
    [signUpDetails],
  );
  return (
    <OnboardingCard
      title="Finalize all details before proceeding."
      subTitle="Once confirmed, you can manage company payments and issue wallets."
      classes={{
        root: "w-160",
      }}
    >
      <div className="flex flex-col space-y-3">
        <div className="flex flex-col space-y-2 rounded-lg border border-primary px-5 py-3">
          <div className="item flex items-center">
            <span className="flex-1 text-sm font-medium text-muted">
              Company Name
            </span>
            <span className="text-sm text-body">
              {signUpDetails?.companyName}
            </span>
          </div>
          <div className="item flex items-center">
            <span className="flex-1 text-sm font-medium text-muted">
              Super Admin
            </span>
            <span className="text-sm text-body">
              {signUpDetails?.superAdminName}
            </span>
          </div>
        </div>
        {details.map(({ label, value }) => (
          <div className="flex items-start space-x-3 rounded-lg border border-primary px-5 py-3">
            <span className="text-sm font-medium text-muted">{label}</span>
            <div className="flex flex-1 justify-end">{value}</div>
          </div>
        ))}
      </div>
      <Button size="sm" onClick={noop} className="w-full">
        Confirm and Create Your Account
      </Button>
    </OnboardingCard>
  );
};
