import { useState } from "react";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(
                `${BASE_URL}/api/accounts/login/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        username,
                        password,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(
                    data.detail ||
                        "Login failed. Please check your username and password."
                );
                return;
            }

            localStorage.setItem("access", data.access);
            localStorage.setItem("refresh", data.refresh);

            const decodedToken = jwtDecode(data.access);

            if (decodedToken.role === "admin") {
                navigate("/admin");
            } else {
                navigate("/tenant");
            }
        } catch {
            setError(
                "Could not connect to the server. Please try again later."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 px-4 py-8">
            <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl lg:grid-cols-2">
                {/* Left information section */}
                <section className="hidden bg-slate-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
                    <div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500 text-xl font-bold">
                            PG
                        </div>

                        <h1 className="mt-8 text-4xl font-bold leading-tight">
                            Manage your PG
                            <br />
                            with confidence.
                        </h1>

                        <p className="mt-5 max-w-sm text-slate-300">
                            Keep rooms, tenants, rent, deposits, and payments
                            organised in one simple place.
                        </p>
                    </div>

                    <p className="text-sm text-slate-400">
                        PG Management System
                    </p>
                </section>

                {/* Login form */}
                <section className="p-6 sm:p-10">
                    <div className="mx-auto max-w-md">
                        <div className="mb-8">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-sm font-bold text-indigo-700 lg:hidden">
                                PG
                            </div>

                            <h2 className="mt-5 text-3xl font-bold text-slate-900">
                                Welcome back
                            </h2>

                            <p className="mt-2 text-sm text-slate-600">
                                Sign in to your PG Management account.
                            </p>
                        </div>

                        {error && (
                            <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleLogin} className="space-y-5">
                            <div>
                                <label
                                    htmlFor="username"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Username
                                </label>

                                <input
                                    id="username"
                                    type="text"
                                    value={username}
                                    onChange={(e) =>
                                        setUsername(e.target.value)
                                    }
                                    placeholder="Enter your username"
                                    autoComplete="username"
                                    required
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>

                            <div>
                                <div className="mb-2 flex items-center justify-between">
                                    <label
                                        htmlFor="password"
                                        className="block text-sm font-semibold text-slate-700"
                                    >
                                        Password
                                    </label>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>

                                <input
                                    id="password"
                                    type={
                                        showPassword ? "text" : "password"
                                    }
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? "Signing in..." : "Sign in"}
                            </button>
                        </form>

                        <p className="mt-8 text-center text-sm text-slate-500">
                            Secure access for PG administrators and tenants.
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Login;