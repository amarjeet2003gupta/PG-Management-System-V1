import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;

function Users() {
    const [users, setUsers] = useState([]);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("access");

    const fetchUsers = async () => {
        try {
            const response = await fetch(
                `${BASE_URL}/api/accounts/users/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setUsers(data);
            } else {
                setMessage(data.error || "Could not load users.");
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (password !== confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        setSaving(true);

        try {
            const response = await fetch(
                `${BASE_URL}/api/accounts/register/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        username,
                        password,
                        confirm_password: confirmPassword,
                    }),
                }
            );

            const data = await response.json();

            if (response.ok) {
                setUsers((currentUsers) => [
                    ...currentUsers,
                    data.user,
                ]);

                setUsername("");
                setPassword("");
                setConfirmPassword("");

                setMessage(
                    `User "${data.user.username}" created successfully.`
                );
            } else {
                const errorMessage =
                    data.username?.[0] ||
                    data.password?.[0] ||
                    data.confirm_password?.[0] ||
                    data.non_field_errors?.[0] ||
                    data.error ||
                    "Could not create user.";

                setMessage(errorMessage);
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                    <div>
                        <p className="text-sm font-medium text-indigo-600">
                            PG Management System
                        </p>
                        <h1 className="text-2xl font-bold text-slate-900">
                            User Management
                        </h1>
                    </div>

                    <Link
                        to="/admin"
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        Back to Dashboard
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">
                        Create Tenant Login
                    </h2>
                    <p className="mt-1 text-slate-600">
                        Create a username and password before adding a tenant.
                    </p>
                </div>

                {message && (
                    <div className="mb-6 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-800">
                        {message}
                    </div>
                )}

                <div className="grid gap-8 lg:grid-cols-3">
                    <section className="h-fit rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                        <h2 className="text-xl font-bold text-slate-900">
                            New User
                        </h2>

                        <form
                            onSubmit={handleSubmit}
                            className="mt-6 space-y-5"
                        >
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Username
                                </label>

                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) =>
                                        setUsername(e.target.value)
                                    }
                                    placeholder="Example: rahul101"
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Password
                                </label>

                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="Minimum 8 characters"
                                    minLength="8"
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Confirm Password
                                </label>

                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(e.target.value)
                                    }
                                    placeholder="Enter password again"
                                    minLength="8"
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? "Creating..." : "Create User"}
                            </button>
                        </form>
                    </section>

                    <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
                        <h2 className="text-xl font-bold text-slate-900">
                            All Users
                        </h2>

                        <p className="mt-1 text-sm text-slate-600">
                            Create a tenant record after creating their login.
                        </p>

                        {loading ? (
                            <p className="py-12 text-center text-slate-500">
                                Loading users...
                            </p>
                        ) : users.length === 0 ? (
                            <p className="py-12 text-center text-slate-500">
                                No users created yet.
                            </p>
                        ) : (
                            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                {users.map((user) => (
                                    <div
                                        key={user.id}
                                        className="rounded-xl border border-slate-200 p-4"
                                    >
                                        <p className="text-xs font-semibold uppercase text-slate-500">
                                            Username
                                        </p>

                                        <p className="mt-1 text-lg font-bold text-slate-900">
                                            {user.username}
                                        </p>

                                        <span
                                            className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                                                user.role === "admin"
                                                    ? "bg-indigo-100 text-indigo-700"
                                                    : "bg-emerald-100 text-emerald-700"
                                            }`}
                                        >
                                            {user.role === "admin"
                                                ? "Admin"
                                                : "Tenant User"}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}

export default Users;