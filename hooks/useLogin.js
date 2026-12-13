import { useMutation } from "@tanstack/react-query";
import { api } from "../api/axios";
import { setAccessToken } from "../api/authStore";

/**
 * Login mutation: POST /auth/login with { email, password }.
 * On success stores access_token and returns { user, access_token, ... }.
 */
export function useLogin() {
    return useMutation({
        mutationFn: async (credentials) => {
            const res = await api.post("/auth/login", {
                username: credentials.username,
                password: credentials.password,
            });
            const data = res.data;
            if (data.access_token) {
                setAccessToken(data.access_token);
            }
            return data;
        },
    });
}
