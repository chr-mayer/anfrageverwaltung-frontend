import { useQuery } from "@tanstack/react-query";
import api, { refreshAccessToken } from "../api/axios";

/**
 * Fetches current user from /auth/me.
 * On app reload the access token is only in memory, so we try refresh once first (cookie),
 * then call /auth/me with a freshly set Authorization header (via request interceptor).
 */
export function useAuthBootstrap() {
    return useQuery({
        queryKey: ["auth-bootstrap"],
        queryFn: async () => {
            try {
                // Wichtig: verhindert den initialen /auth/me 401 nach Reload
                await refreshAccessToken().catch(() => null);

                const res = await api.get("/auth/me");
                return { user: res.data };
            } catch {
                return null;
            }
        },
        retry: false,
        staleTime: 5 * 60 * 1000,
    });
}
