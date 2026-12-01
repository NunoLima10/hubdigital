import { API } from "@/api/api";
import { useQuery } from "@tanstack/react-query";

export function useAuthOptions() {
  const query = useQuery({
    queryKey: ["auth-options"],
    queryFn: async () => {
      const response = await API.get<{ data: { emailPasswordEnabled: boolean; githubEnabled: boolean } }>("/auth-options");
      return response.data.data;
    },
    staleTime: 30_000,
  });
  // Hide password forms until the server explicitly enables them.
  return {
    emailPasswordEnabled: query.data?.emailPasswordEnabled === true,
    githubEnabled: query.data?.githubEnabled === true,
  };
}
