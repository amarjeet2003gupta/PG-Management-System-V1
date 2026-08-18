import { useEffect, useState } from "react";

const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;

function TenantDashboard() {
    const [tenants, setTenants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showActive, setShowActive] = useState(true);
    const [paymentSettings, setPaymentSettings] = useState(null);
    const [paymentAmount, setPaymentAmount] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("upi");
    const [transactionId, setTransactionId] = useState("");
    const [paymentTenantId, setPaymentTenantId] = useState(null);
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const token = localStorage.getItem("access");

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(amount);

    const fetchMyTenants = async () => {
        try {
            const response = await fetch(`${BASE_URL}/api/tenants/`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (response.ok) {
                setTenants(data);
            } else {
                setMessage(data.error || "Could not load your details.");
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    const fetchPaymentSettings = async () => {
        try {
            const response = await fetch(
                `${BASE_URL}/api/tenants/payment-settings/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setPaymentSettings(data);
            }
        } catch {
            // Payment details are optional, so no message is needed here.
        }
    };

    useEffect(() => {
        fetchMyTenants();
        fetchPaymentSettings();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        window.location.href = "/login";
    };

    const closePaymentForm = () => {
        setPaymentAmount("");
        setPaymentMethod("upi");
        setTransactionId("");
        setPaymentTenantId(null);
    };

    const handlePayment = async (tenantId) => {
        setMessage("");

        if (!paymentAmount || Number(paymentAmount) <= 0) {
            setMessage("Please enter a valid payment amount.");
            return;
        }

        if (paymentMethod !== "cash" && !transactionId.trim()) {
            setMessage("Please enter the transaction ID.");
            return;
        }

        setSubmitting(true);

        try {
            const response = await fetch(
                `${BASE_URL}/api/tenants/${tenantId}/payment/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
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

            const data = await response.json();

            if (response.ok) {
                setMessage(
                    "Payment submitted successfully. Waiting for admin approval."
                );
                closePaymentForm();
            } else {
                setMessage(data.error || "Payment submission failed.");
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setSubmitting(false);
        }
    };

    const filteredTenants = tenants.filter(
        (tenant) => tenant.is_active === showActive
    );

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-100">
                <p className="text-slate-600">Loading your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                    <div>
                        <p className="text-sm font-medium text-indigo-600">
                            PG Management System
                        </p>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Tenant Dashboard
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

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">
                        Welcome
                    </h2>
                    <p className="mt-1 text-slate-600">
                        View your rent, security deposit, and payment details.
                    </p>
                </div>

                {message && (
                    <div className="mb-6 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-800">
                        {message}
                    </div>
                )}

                <div className="mb-6 flex rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-200 sm:w-fit">
                    <button
                        onClick={() => setShowActive(true)}
                        className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition sm:flex-none ${
                            showActive
                                ? "bg-indigo-600 text-white"
                                : "text-slate-600 hover:bg-slate-100"
                        }`}
                    >
                        Active Stay
                    </button>

                    <button
                        onClick={() => setShowActive(false)}
                        className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition sm:flex-none ${
                            !showActive
                                ? "bg-indigo-600 text-white"
                                : "text-slate-600 hover:bg-slate-100"
                        }`}
                    >
                        Previous Stay
                    </button>
                </div>

                {showActive && paymentSettings && (
                    <section className="mb-8 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                        <div className="bg-indigo-600 px-6 py-5 text-white">
                            <p className="text-sm font-medium text-indigo-100">
                                Payment Information
                            </p>
                            <h2 className="mt-1 text-xl font-bold">
                                Pay your PG rent securely
                            </h2>
                        </div>

                        <div className="grid gap-6 p-6 sm:grid-cols-2 sm:items-center">
                            <div>
                                <p className="text-sm text-slate-600">
                                    Use the UPI ID below or scan the QR code to
                                    make your payment.
                                </p>

                                <div className="mt-4 rounded-xl bg-slate-100 p-4">
                                    <p className="text-xs font-semibold uppercase text-slate-500">
                                        UPI ID
                                    </p>
                                    <p className="mt-1 break-all text-lg font-bold text-slate-900">
                                        {paymentSettings.upi_id}
                                    </p>
                                </div>
                            </div>

                            <div className="flex justify-center">
                                <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                                    <img
                                        src={`${BASE_URL}${paymentSettings.qr_code}`}
                                        alt="PG Payment QR Code"
                                        className="h-48 w-48 object-contain sm:h-56 sm:w-56"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {filteredTenants.length === 0 ? (
                    <section className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                        <p className="text-lg font-semibold text-slate-700">
                            No {showActive ? "active" : "previous"} tenant
                            records found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Your PG details will appear here when available.
                        </p>
                    </section>
                ) : (
                    <div className="space-y-6">
                        {filteredTenants.map((tenant) => (
                            <section
                                key={tenant.id}
                                className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200"
                            >
                                <div className="flex flex-col gap-4 bg-slate-900 px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-300">
                                            Tenant Room No: {tenant.room_number}
                                        </p>
                                        <h2 className="mt-1 text-xl font-bold">
                                            Your PG Stay Details
                                        </h2>
                                    </div>

                                    <span
                                        className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${
                                            tenant.is_active
                                                ? "bg-emerald-400 text-emerald-950"
                                                : "bg-slate-600 text-white"
                                        }`}
                                    >
                                        {tenant.is_active
                                            ? "Active Stay"
                                            : "Inactive"}
                                    </span>
                                </div>

                                <div className="p-6">
                                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                        <div className="rounded-xl bg-indigo-50 p-4">
                                            <p className="text-xs font-semibold uppercase text-indigo-600">
                                                Monthly Rent
                                            </p>
                                            <p className="mt-2 text-xl font-bold text-slate-900">
                                                {formatCurrency(
                                                    tenant.monthly_rent
                                                )}
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-emerald-50 p-4">
                                            <p className="text-xs font-semibold uppercase text-emerald-600">
                                                Security Balance
                                            </p>
                                            <p className="mt-2 text-xl font-bold text-slate-900">
                                                {formatCurrency(
                                                    tenant.security_balance
                                                )}
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-amber-50 p-4">
                                            <p className="text-xs font-semibold uppercase text-amber-600">
                                                Initial Deposit
                                            </p>
                                            <p className="mt-2 text-xl font-bold text-slate-900">
                                                {formatCurrency(
                                                    tenant.initial_security_deposit
                                                )}
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-slate-100 p-4">
                                            <p className="text-xs font-semibold uppercase text-slate-500">
                                                People
                                            </p>
                                            <p className="mt-2 text-xl font-bold text-slate-900">
                                                {tenant.number_of_people}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
                                        <div>
                                            <p className="text-sm text-slate-500">
                                                Joining Date
                                            </p>
                                            <p className="mt-1 font-semibold text-slate-800">
                                                {tenant.joining_date}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm text-slate-500">
                                                Leaving Date
                                            </p>
                                            <p className="mt-1 font-semibold text-slate-800">
                                                {tenant.leaving_date ||
                                                    "Still living"}
                                            </p>
                                        </div>
                                    </div>

                                    {tenant.is_active && (
                                        <div className="mt-6 border-t border-slate-100 pt-6">
                                            {paymentTenantId === tenant.id ? (
                                                <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
                                                    <div className="mb-5">
                                                        <p className="text-sm font-medium text-indigo-600">
                                                            Payment Request
                                                        </p>
                                                        <h3 className="mt-1 text-lg font-bold text-slate-900">
                                                            Submit a Payment
                                                        </h3>
                                                    </div>

                                                    <div className="grid gap-4 sm:grid-cols-2">
                                                        <div>
                                                            <label
                                                                htmlFor={`amount-${tenant.id}`}
                                                                className="mb-2 block text-sm font-semibold text-slate-700"
                                                            >
                                                                Amount
                                                            </label>

                                                            <input
                                                                id={`amount-${tenant.id}`}
                                                                type="number"
                                                                min="1"
                                                                placeholder="Enter amount"
                                                                value={
                                                                    paymentAmount
                                                                }
                                                                onChange={(e) =>
                                                                    setPaymentAmount(
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                                            />
                                                        </div>

                                                        <div>
                                                            <label
                                                                htmlFor={`method-${tenant.id}`}
                                                                className="mb-2 block text-sm font-semibold text-slate-700"
                                                            >
                                                                Payment Method
                                                            </label>

                                                            <select
                                                                id={`method-${tenant.id}`}
                                                                value={
                                                                    paymentMethod
                                                                }
                                                                onChange={(e) => {
                                                                    setPaymentMethod(
                                                                        e.target
                                                                            .value
                                                                    );

                                                                    if (
                                                                        e.target
                                                                            .value ===
                                                                        "cash"
                                                                    ) {
                                                                        setTransactionId(
                                                                            ""
                                                                        );
                                                                    }
                                                                }}
                                                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                                            >
                                                                <option value="upi">
                                                                    UPI
                                                                </option>
                                                                <option value="bank">
                                                                    Bank Transfer
                                                                </option>
                                                                <option value="cash">
                                                                    Cash
                                                                </option>
                                                            </select>
                                                        </div>
                                                    </div>

                                                    {paymentMethod !==
                                                        "cash" && (
                                                        <div className="mt-4">
                                                            <label
                                                                htmlFor={`transaction-${tenant.id}`}
                                                                className="mb-2 block text-sm font-semibold text-slate-700"
                                                            >
                                                                Transaction ID
                                                            </label>

                                                            <input
                                                                id={`transaction-${tenant.id}`}
                                                                type="text"
                                                                placeholder="Enter transaction ID"
                                                                value={
                                                                    transactionId
                                                                }
                                                                onChange={(e) =>
                                                                    setTransactionId(
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                                            />
                                                        </div>
                                                    )}

                                                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                                                        <button
                                                            onClick={() =>
                                                                handlePayment(
                                                                    tenant.id
                                                                )
                                                            }
                                                            disabled={
                                                                submitting
                                                            }
                                                            className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                                        >
                                                            {submitting
                                                                ? "Submitting..."
                                                                : "Submit Payment"}
                                                        </button>

                                                        <button
                                                            onClick={
                                                                closePaymentForm
                                                            }
                                                            disabled={
                                                                submitting
                                                            }
                                                            className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => {
                                                        setMessage("");
                                                        setPaymentTenantId(
                                                            tenant.id
                                                        );
                                                    }}
                                                    className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                                >
                                                    Make a Payment
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </section>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

export default TenantDashboard;