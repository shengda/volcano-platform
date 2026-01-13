import { useParams } from "react-router-dom";

export const useOrgLink = (to: string) => {
  const { orgId } = useParams();
  return `/organization/${orgId}${to}`;
};
