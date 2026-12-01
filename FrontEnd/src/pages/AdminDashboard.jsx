import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiFetch } from "../api";

function AdminDashboard() {
    const [message, setMessage] = useState("");

    const [pendingPayments, setPendingPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    // Admin payment states
    const [showPaymentForm, setShowPaymentForm] = useState(false);
    const [tenants, setTenants] = useState([]);
    const [selectedTenantId, setSelectedTenantId] = useState("");
    const [paymentAmount, setPaymentAmount] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("upi");
    const [transactionId, setTransactionId] = useState("");
    const [submittingPayment, setSubmittingPayment] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        window.location.href = "/login";
    };

    const fetchPendingPayments = async () => {
        try {
            const response = await apiFetch(
                "/api/tenants/payments/pending/"
            );

            if (!response) return;

            const data = await response.json();

            if (response.ok) {
                setPendingPayments(data);
            } else {
                setMessage(
                    data.error || "Could not load pending payments."
                );
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    const fetchTenants = async () => {
        try {
            const response = await apiFetch("/api/tenants/");

            if (!response) return;

            const data = await response.json();

            if (response.ok) {
                setTenants(data);
            } else {
                setMessage(
                    data.error || "Could not load tenants."
                );
            }
        } catch {
            setMessage("Could not connect to the server.");
        }
    };

    useEffect(() => {
        fetchPendingPayments();
        fetchTenants();
    }, []);

    const handleDeductRent = async () => {
        setMessage("");

        try {
            const response = await apiFetch(
                "/api/tenants/deduct-rent/",
                {
                    method: "POST",
                }
            );

            if (!response) return;

            const data = await response.json();

            if (response.ok) {
                setMessage(
                    data.rent_deducted_for.length === 0
                        ? "No rent was due today."
                        : `Rent deducted for tenant IDs: ${data.rent_deducted_for.join(
                              ", "
                          )}`
                );
            } else {
                setMessage(
                    data.error || "Rent deduction failed."
                );
            }
        } catch {
            setMessage("Could not connect to the server.");
        }
    };

    const handlePaymentAction = async (paymentId, action) => {
        setProcessingId(paymentId);
        setMessage("");

        try {
            const response = await apiFetch(
                `/api/tenants/payments/${paymentId}/${action}/`,
                {
                    method: "POST",
                }
            );

            if (!response) return;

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
                setMessage(
                    data.error || "Payment action failed."
                );
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setProcessingId(null);
        }
    };

    const handleAdminPayment = async () => {
        setMessage("");

        if (!selectedTenantId) {
            setMessage("Please select a tenant.");
            return;
        }

        if (!paymentAmount || Number(paymentAmount) <= 0) {
            setMessage("Please enter a valid payment amount.");
            return;
        }

        if (!paymentMethod) {
            setMessage("Please select a payment method.");
            return;
        }

        if (
            paymentMethod !== "cash" &&
            !transactionId.trim()
        ) {
            setMessage("Please enter the transaction ID.");
            return;
        }

        setSubmittingPayment(true);

        try {
            const response = await apiFetch(
                `/api/tenants/${selectedTenantId}/payment/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        amount: paymentAmount,
                        payment_method: paymentMethod,
                        transaction_id:
                            paymentMethod === "cash"
                                ? ""
                                : transactionId,
                    }),
                }
            );

            if (!response) return;

            const data = await response.json();

            if (response.ok) {
                setMessage(
                    data.message ||
                        "Payment recorded successfully."
                );

                // Reset form
                setSelectedTenantId("");
                setPaymentAmount("");
                setPaymentMethod("upi");
                setTransactionId("");

                // Collapse form after successful payment
                setShowPaymentForm(false);
            } else {
                setMessage(
                    data.error || "Payment submission failed."
                );
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setSubmittingPayment(false);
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
                        Manage rooms, tenants, user accounts, payments,
                        and monthly rent.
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

                    {/* Make Payment Card */}
                    <button
                        type="button"
                        onClick={() =>
                            setShowPaymentForm((current) => !current)
                        }
                        className="min-h-52 rounded-2xl bg-white p-6 text-left shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg"
                    >
                        <p className="text-sm font-medium text-indigo-600">
                            Payment Management
                        </p>

                        <h3 className="mt-3 text-2xl font-bold text-slate-900">
                            Make Payment
                        </h3>

                        <p className="mt-3 text-sm leading-6 text-slate-600">
                            Record a payment received from any tenant.
                        </p>

                        <p className="mt-4 text-sm font-semibold text-indigo-600">
                            {showPaymentForm
                                ? "Click to collapse"
                                : "Click to open"}
                        </p>
                    </button>
                </section>

                {message && (
                    <div className="mb-6 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-800">
                        {message}
                    </div>
                )}

                {/* Expanded Admin Payment Form */}
                {showPaymentForm && (
                    <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                Make Payment for Tenant
                            </h2>

                            <p className="mt-1 text-sm text-slate-600">
                                Record a payment received from any tenant.
                                Admin payments are approved immediately.
                            </p>
                        </div>

                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                            {/* Tenant */}
                            <div>
                                <label
                                    htmlFor="admin-payment-tenant"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Tenant
                                </label>

                                <select
                                    id="admin-payment-tenant"
                                    value={selectedTenantId}
                                    onChange={(e) =>
                                        setSelectedTenantId(e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                >
                                    <option value="">
                                        Select a tenant
                                    </option>

                                    {tenants
                                        .filter((tenant) => tenant.is_active)
                                        .map((tenant) => (
                                            <option
                                                key={tenant.id}
                                                value={tenant.id}
                                            >
                                                Tenant #{tenant.id} - Room{" "}
                                                {tenant.room_number}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            {/* Amount */}
                            <div>
                                <label
                                    htmlFor="admin-payment-amount"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Amount
                                </label>

                                <input
                                    id="admin-payment-amount"
                                    type="number"
                                    min="1"
                                    placeholder="Enter amount"
                                    value={paymentAmount}
                                    onChange={(e) =>
                                        setPaymentAmount(e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>

                            {/* Payment Method */}
                            <div>
                                <label
                                    htmlFor="admin-payment-method"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Payment Method
                                </label>

                                <select
                                    id="admin-payment-method"
                                    value={paymentMethod}
                                    onChange={(e) => {
                                        setPaymentMethod(e.target.value);

                                        if (e.target.value === "cash") {
                                            setTransactionId("");
                                        }
                                    }}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                >
                                    <option value="upi">UPI</option>
                                    <option value="bank">
                                        Bank Transfer
                                    </option>
                                    <option value="cash">Cash</option>
                                </select>
                            </div>

                            {/* Transaction ID */}
                            {paymentMethod !== "cash" && (
                                <div>
                                    <label
                                        htmlFor="admin-payment-transaction"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Transaction ID
                                    </label>

                                    <input
                                        id="admin-payment-transaction"
                                        type="text"
                                        placeholder="Enter transaction ID"
                                        value={transactionId}
                                        onChange={(e) =>
                                            setTransactionId(e.target.value)
                                        }
                                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="mt-5 flex gap-3">
                            <button
                                onClick={handleAdminPayment}
                                disabled={submittingPayment}
                                className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {submittingPayment
                                    ? "Recording Payment..."
                                    : "Make Payment"}
                            </button>

                            <button
                                type="button"
                                onClick={() => setShowPaymentForm(false)}
                                className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                        </div>
                    </section>
                )}

                {/* Pending Payments */}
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
                                                        Tenant #
                                                        {payment.tenant}
                                                    </span>
                                                </div>

                                                <div className="flex justify-between gap-4">
                                                    <span className="text-slate-500">
                                                        User Name
                                                    </span>

                                                    <span className="font-medium text-slate-800">
                                                        Tenant #
                                                        {payment.tenant_username}
                                                    </span>
                                                </div>

                                                <div className="flex justify-between gap-4">
                                                    <span className="text-slate-500">
                                                        Room Number
                                                    </span>

                                                    <span className="font-medium text-slate-800">
                                                        Tenant #
                                                        {payment.room_number}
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
                                            {pendingPayments.map(
                                                (payment) => (
                                                    <tr
                                                        key={payment.id}
                                                        className="hover:bg-slate-50"
                                                    >
                                                        <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                                                            #{payment.id}
                                                        </td>

                                                        <td className="px-4 py-4 text-sm text-slate-600">
                                                            Tenant #
                                                            {payment.tenant}
                                                        </td>
                                                        
                                                        <td className="px-4 py-4 text-sm text-slate-600">
                                                            <div className="font-medium text-slate-900">
                                                                {payment.tenant_username}
                                                            </div>
                                                            <div className="text-xs text-slate-500">
                                                                Room {payment.room_number}
                                                            </div>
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
                                                            {
                                                                payment.payment_date
                                                            }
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
                                                )
                                            )}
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