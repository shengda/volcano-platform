import { RolePermissionType } from "../../../gql/generated/graphql.ts";
import { graphql, useQueryFunc } from "../../../gql/index.ts";
import { useInvalidateQueries } from "../../../hooks/queries/useInvalidateQueries.ts";
import { useUserHasPermissions } from "../../../organization/hooks/useUserHasPermissions.ts";
import { useOrganization } from "../../../organization/index.ts";
import {
  Button,
  Divider,
  InputText,
  MAX_NAME_LENGTH,
} from "../../../ui/index.ts";
import { cardClasses } from "../../../utils/constants.ts";
import { useCustomForm } from "../../../utils/hooks/useCustomForm.tsx";
import { CompanyInfo } from "../../types.ts";
import { PencilIcon, XMarkIcon } from "@heroicons/react/16/solid";
import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

const updateOrgMutation = graphql(`
  mutation UpdateOrg($input: UpdateOrganizationInput!) {
    updateOrganization(input: $input)
  }
`);

export const Company = () => {
  const { invalidateOrganizations } = useInvalidateQueries();
  const { orgName, orgId } = useOrganization();

  const [isEditing, setIsEditing] = useState(false);
  const { queryFunc: updateOrg, isLoading } = useQueryFunc(updateOrgMutation);
  const { formValues, handleChange } = useCustomForm<CompanyInfo>({
    defaultValues: {
      orgName: orgName,
    },
  });

  const handleInputValChange =
    (key: keyof CompanyInfo) => (e: ChangeEvent<HTMLInputElement> | string) => {
      if (typeof e === "string") {
        handleChange(key)(e);
        return;
      }
      handleChange(key)(e.target.value);
    };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (!formValues.orgName) {
        toast.error("Company name is required");
        return;
      }
      await updateOrg({
        input: {
          name: formValues.orgName,
          orgId: orgId ?? "",
        },
      });
      invalidateOrganizations();
      setIsEditing(false);

      toast.success("Changes saved successfully");
    } catch (error) {
      toast.error("There was an error saving changes");
    }
  };

  const isSubmitDisabled = useMemo(
    () => !formValues.orgName || formValues?.orgName === orgName,
    [formValues, orgName],
  );

  const hasPermission = useUserHasPermissions();
  const canEditOrganizationName = hasPermission([
    RolePermissionType.UpdateOrganizationName,
  ]);

  return (
    <div className={twMerge("flex flex-col space-y-6", cardClasses)}>
      <div className="flex items-center justify-between">
        <span className="text-lg font-semibold text-headings">
          Company Details
        </span>
      </div>
      <form className="flex flex-col space-y-6" onSubmit={handleSubmit}>
        <div className="flex space-x-6">
          <InputText
            value={formValues?.orgName}
            onChange={handleInputValChange("orgName")}
            placeholder="Company Name"
            className="h-14"
            error={formValues?.orgName === ""}
            disabled={!canEditOrganizationName || !isEditing}
            maxLength={MAX_NAME_LENGTH}
          />
          {isEditing && canEditOrganizationName ? (
            <div className="flex items-center gap-xs">
              <button
                onClick={() => {
                  setIsEditing(false);
                  handleInputValChange("orgName")(orgName ?? "");
                }}
                type="button"
              >
                <XMarkIcon className="size-4 text-error" />
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setIsEditing(true)}>
              <PencilIcon className="size-4" />
            </button>
          )}
        </div>

        <Divider variant="horizontal" className="w-full" />

        <Button
          disabled={isSubmitDisabled}
          loading={isLoading}
          type="submit"
          size="sm"
          className="w-full"
        >
          Save Changes
        </Button>
      </form>
    </div>
  );
};
