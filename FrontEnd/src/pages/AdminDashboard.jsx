import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;

function AdminDashboard() {
    const [message, setMessage] = useState("");
    const [pendingPayments, setPendingPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    const token = localStorage.getItem("access");

    const handleLogout = () => {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        window.location.href = "/login";
    };

    const fetchPendingPayments = async () => {
        try {
            const response = await fetch(
                `${BASE_URL}/api/tenants/payments/pending/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setPendingPayments(data);
            } else {
                setMessage(data.error || "Could not load pending payments.");
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingPayments();
    }, []);

    const handleDeductRent = async () => {
        setMessage("");

        try {
            const response = await fetch(
                `${BASE_URL}/api/tenants/deduct-rent/`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage(
                    data.rent_deducted_for.length === 0
                        ? "No rent was due today."
                        : `Rent deducted for tenant IDs: ${data.rent_deducted_for.join(", ")}`
                );
            } else {
                setMessage(data.error || "Rent deduction failed.");
            }
        } catch {
            setMessage("Could not connect to the server.");
        }
    };

    const handlePaymentAction = async (paymentId, action) => {
        setProcessingId(paymentId);

        try {
            const response = await fetch(
                `${BASE_URL}/api/tenants/payments/${paymentId}/${action}/`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setPendingPayments((currentPayments) =>
                    currentPayments.filter(
                        (payment) => payment.id !== paymentId
                    )
                );

                setMessage(
                    action === "approve"
                        ? "Payment approved successfully."
                        : "Payment rejected."
                );
            } else {
                setMessage(data.error || "Payment action failed.");
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setProcessingId(null);
        }
    };

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(amount);

    return (
        <div className="min-h-screen bg-slate-100">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                    <div>
                        <p className="text-sm font-medium text-indigo-600">
                            PG Management System
                        </p>

                        <h1 className="text-2xl font-bold text-slate-900">
                            Admin Dashboard
                        </h1>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">
                        Welcome back
                    </h2>

                    <p className="mt-1 text-slate-600">
                        Manage rooms, tenants, user accounts, payments, and
                        monthly rent.
                    </p>
                </div>

                {/* Dashboard cards */}
                <section className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    <Link
                        to="/admin/rooms"
                        className="min-h-52 rounded-2xl bg-indigo-600 p-6 text-white shadow-sm transition hover:-translate-y-1 hover:bg-indigo-700 hover:shadow-lg"
                    >
                        <p className="text-sm font-medium text-indigo-100">
                            Property Management
                        </p>

                        <h3 className="mt-3 text-2xl font-bold">
                            Manage Rooms
                        </h3>

                        <p className="mt-3 text-sm leading-6 text-indigo-100">
                            Add rooms and manage floor, capacity, and rent.
                        </p>
                    </Link>

                    <Link
                        to="/admin/tenants"
                        className="min-h-52 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg"
                    >
                        <p className="text-sm font-medium text-emerald-600">
                            Tenant Management
                        </p>

                        <h3 className="mt-3 text-2xl font-bold text-slate-900">
                            Manage Tenants
                        </h3>

                        <p className="mt-3 text-sm leading-6 text-slate-600">
                            Assign rooms, update tenant details, and mark
                            tenants as left.
                        </p>
                    </Link>

                    <Link
                        to="/admin/users"
                        className="min-h-52 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg"
                    >
                        <p className="text-sm font-medium text-violet-600">
                            Account Management
                        </p>

                        <h3 className="mt-3 text-2xl font-bold text-slate-900">
                            Manage Users
                        </h3>

                        <p className="mt-3 text-sm leading-6 text-slate-600">
                            Create secure login accounts for new tenants.
                        </p>
                    </Link>

                    <div className="min-h-52 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                        <p className="text-sm font-medium text-amber-600">
                            Payments Awaiting Review
                        </p>

                        <p className="mt-3 text-5xl font-bold text-slate-900">
                            {pendingPayments.length}
                        </p>

                        <p className="mt-3 text-sm leading-6 text-slate-600">
                            Pending payment
                            {pendingPayments.length !== 1 ? "s" : ""} require
                            your approval.
                        </p>
                    </div>
                </section>

                {message && (
                    <div className="mb-6 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-800">
                        {message}
                    </div>
                )}

                <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                Pending Payments
                            </h2>

                            <p className="mt-1 text-sm text-slate-600">
                                Review tenant payments before adding them to
                                the balance.
                            </p>
                        </div>

                        <button
                            onClick={handleDeductRent}
                            className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
                        >
                            Deduct Pending Rent
                        </button>
                    </div>

                    <div className="mt-6">
                        {loading ? (
                            <p className="py-10 text-center text-slate-500">
                                Loading payments...
                            </p>
                        ) : pendingPayments.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
                                <p className="text-lg font-semibold text-slate-700">
                                    No pending payments
                                </p>

                                <p className="mt-1 text-sm text-slate-500">
                                    New tenant payment requests will appear
                                    here.
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Mobile payment cards */}
                                <div className="space-y-4 md:hidden">
                                    {pendingPayments.map((payment) => (
                                        <div
                                            key={payment.id}
                                            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <p className="text-sm font-medium text-slate-500">
                                                        Payment #{payment.id}
                                                    </p>

                                                    <p className="mt-1 text-xl font-bold text-slate-900">
                                                        {formatCurrency(
                                                            payment.amount
                                                        )}
                                                    </p>
                                                </div>

                                                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                                                    Pending
                                                </span>
                                            </div>

                                            <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
                                                <div className="flex justify-between gap-4">
                                                    <span className="text-slate-500">
                                                        Tenant
                                                    </span>

                                                    <span className="font-medium text-slate-800">
                                                        Tenant #{payment.tenant}
                                                    </span>
                                                </div>

                                                <div className="flex justify-between gap-4">
                                                    <span className="text-slate-500">
                                                        Method
                                                    </span>

                                                    <span className="font-medium capitalize text-slate-800">
                                                        {
                                                            payment.payment_method
                                                        }
                                                    </span>
                                                </div>

                                                <div className="flex justify-between gap-4">
                                                    <span className="text-slate-500">
                                                        Date
                                                    </span>

                                                    <span className="font-medium text-slate-800">
                                                        {payment.payment_date}
                                                    </span>
                                                </div>

                                                <div className="flex justify-between gap-4">
                                                    <span className="text-slate-500">
                                                        Transaction ID
                                                    </span>

                                                    <span className="max-w-40 break-all text-right font-medium text-slate-800">
                                                        {payment.transaction_id ||
                                                            "Not provided"}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mt-5 grid grid-cols-2 gap-3">
                                                <button
                                                    onClick={() =>
                                                        handlePaymentAction(
                                                            payment.id,
                                                            "approve"
                                                        )
                                                    }
                                                    disabled={
                                                        processingId ===
                                                        payment.id
                                                    }
                                                    className="rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    Approve
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        handlePaymentAction(
                                                            payment.id,
                                                            "reject"
                                                        )
                                                    }
                                                    disabled={
                                                        processingId ===
                                                        payment.id
                                                    }
                                                    className="rounded-lg bg-rose-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Desktop and tablet payment table */}
                                <div className="hidden overflow-x-auto md:block">
                                    <table className="min-w-full divide-y divide-slate-200">
                                        <thead className="bg-slate-50">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-bold uppercase text-slate-500">
                                                    Payment
                                                </th>

                                                <th className="px-4 py-3 text-left text-xs font-bold uppercase text-slate-500">
                                                    Tenant
                                                </th>

                                                <th className="px-4 py-3 text-left text-xs font-bold uppercase text-slate-500">
                                                    Amount
                                                </th>

                                                <th className="px-4 py-3 text-left text-xs font-bold uppercase text-slate-500">
                                                    Method
                                                </th>

                                                <th className="px-4 py-3 text-left text-xs font-bold uppercase text-slate-500">
                                                    Date
                                                </th>

                                                <th className="px-4 py-3 text-right text-xs font-bold uppercase text-slate-500">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-slate-100">
                                            {pendingPayments.map((payment) => (
                                                <tr
                                                    key={payment.id}
                                                    className="hover:bg-slate-50"
                                                >
                                                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                                                        #{payment.id}
                                                    </td>

                                                    <td className="px-4 py-4 text-sm text-slate-600">
                                                        Tenant #{payment.tenant}
                                                    </td>

                                                    <td className="px-4 py-4 text-sm font-bold text-slate-900">
                                                        {formatCurrency(
                                                            payment.amount
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-4 text-sm capitalize text-slate-600">
                                                        {
                                                            payment.payment_method
                                                        }
                                                    </td>

                                                    <td className="px-4 py-4 text-sm text-slate-600">
                                                        {payment.payment_date}
                                                    </td>

                                                    <td className="px-4 py-4 text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <button
                                                                onClick={() =>
                                                                    handlePaymentAction(
                                                                        payment.id,
                                                                        "approve"
                                                                    )
                                                                }
                                                                disabled={
                                                                    processingId ===
                                                                    payment.id
                                                                }
                                                                className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                Approve
                                                            </button>

                                                            <button
                                                                onClick={() =>
                                                                    handlePaymentAction(
                                                                        payment.id,
                                                                        "reject"
                                                                    )
                                                                }
                                                                disabled={
                                                                    processingId ===
                                                                    payment.id
                                                                }
                                                                className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                Reject
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default AdminDashboard;