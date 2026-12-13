//Login.jsx
import {useEffect, useState} from "react";
import { useLogin } from "../hooks/useLogin";
import {useQueryClient} from "@tanstack/react-query";

function Login() {
    const login = useLogin();
    const [credentials, setCredentials] = useState({ username: "", password: "" });

    const handleChange = (e) => {
        setCredentials(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleLogin = (e) => {
        e.preventDefault();
        login.mutate(credentials);
    };

    const queryClient = useQueryClient();

    useEffect(() => {
        if (login.isSuccess && login.data) {
            queryClient.setQueryData(["auth-bootstrap"], { user: login.data.user });
        }
    }, [login.isSuccess, login.data, queryClient]);


    return (
        <div className="flex justify-center items-center h-[70vh] w-[100vw]">
            <div className="bg-white rounded-lg max-w-xl mx-auto mt-12 p-6 shadow-lg w-[70%] h-fit">
                <h3 className="text-3xl">Login</h3>
                <hr className="my-4 text-[#C7C8C9]" />

                <form onSubmit={handleLogin}>
                    <div className="my-5 flex flex-col">
                        <label htmlFor="username">Username</label>
                        <input
                            type="username"
                            name="username"
                            id="username"
                            autoComplete="username"
                            value={credentials.username}
                            onChange={handleChange}
                            className="border border-[#DEE2E6] rounded-md px-2 py-1"
                        />
                    </div>

                    <div className="my-5 flex flex-col">
                        <label htmlFor="password">Passwort</label>
                        <input
                            type="password"
                            name="password"
                            id="password"
                            autoComplete="current-password"
                            value={credentials.password}
                            onChange={handleChange}
                            className="border border-[#DEE2E6] rounded-md px-2 py-1"
                        />
                    </div>

                    <div className="mt-5 flex justify-between">
                        <button
                            type="submit"
                            disabled={login.isPending}
                            className="bg-[#008BD0] px-4 py-2 text-white rounded-md hover:bg-[#026596]"
                        >
                            {login.isPending ? "Logging in..." : "Login"}
                        </button>

                        {login.isError && (
                            <p className="self-center text-red-700 tracking-widest">
                                Login fehlgeschlagen
                            </p>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Login;
