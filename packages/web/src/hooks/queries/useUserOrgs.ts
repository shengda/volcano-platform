import { useAccessToken } from "../../auth";
import { graphql } from "../../gql";
import { useQuery } from "@apollo/client";

export const USER_ORGANIZATIONS = graphql(`
  query UserOrganizations {
    userOrganizations {
      id
    }
  }
`);

export const useUserOrgs = () => {
  const accessToken = useAccessToken();
  return useQuery(USER_ORGANIZATIONS, { skip: !accessToken });
};
