import { useMutation } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../api/axios";
import { clearAuth } from "../api/authStore";

/**
 * Logout mutation: POST /auth/logout, then clear local auth and invalidate bootstrap.
 */
export function useLogout() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            await api.post("/auth/logout");
        },
        onSuccess: () => {
            clearAuth();
            queryClient.setQueryData(["auth-bootstrap"], null);
        },
    });
}
