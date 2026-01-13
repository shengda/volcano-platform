import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";

export function useNavigateOrg() {
  const navigate = useNavigate();
  const { orgId } = useParams();

  return useCallback(
    (to: string) => {
      navigate(`/organization/${orgId}${to}`);
    },
    [navigate, orgId],
  );
}
