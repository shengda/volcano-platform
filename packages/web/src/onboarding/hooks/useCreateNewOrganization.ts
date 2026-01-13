import { useAuth } from "../../auth/index.ts";
import { graphql } from "../../gql/index.ts";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries.ts";
import { useMutation } from "@apollo/client";
import { useCallback } from "react";
import { toast } from "sonner";

const CREATE_ORGANIZATION_DOC = graphql(`
  mutation CreateOrganization($name: String!) {
    createOrganization(name: $name) {
      name
      id
    }
  }
`);

const REGISTER_USER_DOC = graphql(`
  mutation Register($input: RegisterUserInput!) {
    register(input: $input) {
      firstName
      id
    }
  }
`);

export const useCreateNewOrganization = () => {
  const { setUser, user } = useAuth();
  const { invalidateOrganizations } = useInvalidateQueries();

  const [registerUser, { loading: registerUserLoading }] =
    useMutation(REGISTER_USER_DOC);
  const [createOrg, { loading: loadingOrg }] = useMutation(
    CREATE_ORGANIZATION_DOC,
    {
      onCompleted: () => invalidateOrganizations(),
    },
  );

  const createNewOrganization = useCallback(
    async (
      formValues: Readonly<{
        firstName: string;
        lastName: string;
        organizationName: string;
      }>,
    ) => {
      try {
        let userId = user?.id;

        if (!userId) {
          const newUser = await registerUser({
            variables: {
              input: {
                firstName: formValues.firstName,
                lastName: formValues.lastName,
              },
            },
          });
          if (newUser.errors || !newUser.data) {
            toast.error("Error creating user", {
              description: "If this error persists, please contact support",
            });
            return;
          }
          userId = newUser.data.register.id;
        }

        const newOrg = await createOrg({
          variables: { name: formValues.organizationName },
        });
        if (newOrg.errors || !newOrg.data) {
          toast.error("Error creating organization", {
            description: "If this error persists, please contact support",
          });
          return;
        }

        setUser(userId);

        toast.success("Organization created successfully");
        return newOrg.data.createOrganization.id;
      } catch {
        toast.error("Error creating new organization");
        return;
      }
    },
    [createOrg, registerUser, setUser, user?.id],
  );

  return {
    createNewOrganization,
    isLoading: registerUserLoading || loadingOrg,
  };
};
