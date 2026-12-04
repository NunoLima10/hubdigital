import { API } from "@/api/api";
import { useQuery } from "@tanstack/react-query";

export function useAuthOptions() {
  const query = useQuery({
    queryKey: ["auth-options"],
    queryFn: async () => {
      const response = await API.get<{ data: { emailPasswordEnabled: boolean; adminPasswordEnabled?: boolean; githubEnabled: boolean } }>("/auth-options");
      return response.data.data;
    },
    staleTime: 30_000,
  });
  return {
    emailPasswordEnabled: query.data?.emailPasswordEnabled === true,
    // The API only lets admins use password sign-in from this app when off globally.
    passwordFormEnabled:
      query.data?.emailPasswordEnabled === true || query.data?.adminPasswordEnabled === true,
    githubEnabled: query.data?.githubEnabled === true,
  };
}
