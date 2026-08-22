import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;

function Tenants() {
    const [tenants, setTenants] = useState([]);
    const [users, setUsers] = useState([]);
    const [rooms, setRooms] = useState([]);

    const [user, setUser] = useState("");
    const [room, setRoom] = useState("");
    const [joiningDate, setJoiningDate] = useState("");
    const [initialSecurityDeposit, setInitialSecurityDeposit] =
        useState("");
    const [numberOfPeople, setNumberOfPeople] = useState("");

    const [editingTenantId, setEditingTenantId] = useState(null);
    const [showInactive, setShowInactive] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [leavingId, setLeavingId] = useState(null);
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("access");

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(amount);

    const fetchTenants = async () => {
        const response = await fetch(`${BASE_URL}/api/tenants/`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await response.json();

        if (response.ok) {
            setTenants(data);
        } else {
            throw new Error(data.error || "Could not load tenants.");
        }
    };

    const fetchUsers = async () => {
        const response = await fetch(`${BASE_URL}/api/accounts/users/`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await response.json();

        if (response.ok) {
            setUsers(data);
        } else {
            throw new Error(data.error || "Could not load users.");
        }
    };

    const fetchRooms = async () => {
        const response = await fetch(`${BASE_URL}/api/rooms/`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await response.json();

        if (response.ok) {
            setRooms(data);
        } else {
            throw new Error(data.error || "Could not load rooms.");
        }
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                await Promise.all([
                    fetchTenants(),
                    fetchUsers(),
                    fetchRooms(),
                ]);
            } catch (error) {
                setMessage(
                    error.message || "Could not connect to the server."
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const clearForm = () => {
        setEditingTenantId(null);
        setUser("");
        setRoom("");
        setJoiningDate("");
        setInitialSecurityDeposit("");
        setNumberOfPeople("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setSaving(true);

        const tenantData = {
            user,
            room,
            joining_date: joiningDate,
            initial_security_deposit: initialSecurityDeposit,
            number_of_people: numberOfPeople,
        };

        try {
            const response = await fetch(
                editingTenantId
                    ? `${BASE_URL}/api/tenants/${editingTenantId}/`
                    : `${BASE_URL}/api/tenants/`,
                {
                    method: editingTenantId ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(tenantData),
                }
            );

            const data = await response.json();

            if (response.ok) {
                if (editingTenantId) {
                    setTenants((currentTenants) =>
                        currentTenants.map((tenant) =>
                            tenant.id === editingTenantId ? data : tenant
                        )
                    );
                    setMessage("Tenant details updated successfully.");
                } else {
                    setTenants((currentTenants) => [
                        ...currentTenants,
                        data,
                    ]);
                    setMessage("Tenant added successfully.");
                }

                clearForm();
            } else {
                setMessage(
                    data.error ||
                        "Could not save the tenant. Please check the details."
                );
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (tenant) => {
        setEditingTenantId(tenant.id);
        setUser(tenant.user);
        setRoom(tenant.room);
        setJoiningDate(tenant.joining_date);
        setInitialSecurityDeposit(tenant.initial_security_deposit);
        setNumberOfPeople(tenant.number_of_people);
        setShowInactive(false);
        setMessage("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const handleLeave = async (tenantId) => {
        const confirmed = window.confirm(
            "Are you sure you want to mark this tenant as left?"
        );

        if (!confirmed) return;

        setLeavingId(tenantId);
        setMessage("");

        try {
            const response = await fetch(
                `${BASE_URL}/api/tenants/${tenantId}/leave/`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setTenants((currentTenants) =>
                    currentTenants.map((tenant) =>
                        tenant.id === tenantId ? data : tenant
                    )
                );

                setMessage("Tenant marked as left successfully.");
            } else {
                setMessage(data.error || "Could not update tenant status.");
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setLeavingId(null);
        }
    };

    const occupiedRoomIds = tenants
        .filter(
            (tenant) =>
                tenant.is_active && tenant.id !== editingTenantId
        )
        .map((tenant) => tenant.room);

    const getUsername = (userId) => {
        const foundUser = users.find(
            (currentUser) => currentUser.id === userId
        );

        return foundUser ? foundUser.username : "Unknown User";
    };

    const getRoom = (roomId) =>
        rooms.find((currentRoom) => currentRoom.id === roomId);

    const getRoomNumber = (roomId) => {
        const foundRoom = getRoom(roomId);
        return foundRoom ? foundRoom.room_number : "Unknown Room";
    };

    const displayedTenants = tenants.filter((tenant) =>
        showInactive ? !tenant.is_active : tenant.is_active
    );

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-100">
                <p className="text-slate-600">Loading tenant details...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                    <div>
                        <p className="text-sm font-medium text-indigo-600">
                            PG Management System
                        </p>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Tenant Management
                        </h1>
                    </div>

                    <Link
                        to="/admin"
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        Back to Dashboard
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">
                        Manage Tenants
                    </h2>
                    <p className="mt-1 text-slate-600">
                        Add tenant records, update stay details, and track
                        tenants who have left.
                    </p>
                </div>

                {message && (
                    <div className="mb-6 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-800">
                        {message}
                    </div>
                )}

                <div className="mb-6 flex rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-200 sm:w-fit">
                    <button
                        onClick={() => {
                            setShowInactive(false);
                            clearForm();
                        }}
                        className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition sm:flex-none ${
                            !showInactive
                                ? "bg-indigo-600 text-white"
                                : "text-slate-600 hover:bg-slate-100"
                        }`}
                    >
                        Active Tenants
                    </button>

                    <button
                        onClick={() => {
                            setShowInactive(true);
                            clearForm();
                        }}
                        className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition sm:flex-none ${
                            showInactive
                                ? "bg-indigo-600 text-white"
                                : "text-slate-600 hover:bg-slate-100"
                        }`}
                    >
                        Previous Tenants
                    </button>
                </div>

                <div className="grid gap-8 lg:grid-cols-3">
                    {!showInactive && (
                        <section className="h-fit rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-1">
                            <div className="mb-6">
                                <p className="text-sm font-medium text-indigo-600">
                                    {editingTenantId
                                        ? "Update tenant details"
                                        : "Create a tenant record"}
                                </p>

                                <h2 className="mt-1 text-xl font-bold text-slate-900">
                                    {editingTenantId
                                        ? "Edit Tenant"
                                        : "Add Tenant"}
                                </h2>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label
                                        htmlFor="user"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        User
                                    </label>

                                    <select
                                        id="user"
                                        value={user}
                                        onChange={(e) =>
                                            setUser(e.target.value)
                                        }
                                        required
                                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                    >
                                        <option value="">
                                            Select a user
                                        </option>

                                        {users.map((currentUser) => (
                                            <option
                                                key={currentUser.id}
                                                value={currentUser.id}
                                            >
                                                {currentUser.username}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="room"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Room
                                    </label>

                                    <select
                                        id="room"
                                        value={room}
                                        onChange={(e) =>
                                            setRoom(e.target.value)
                                        }
                                        required
                                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                    >
                                        <option value="">
                                            Select an available room
                                        </option>

                                        {rooms
                                            .filter(
                                                (currentRoom) =>
                                                    !occupiedRoomIds.includes(
                                                        currentRoom.id
                                                    )
                                            )
                                            .map((currentRoom) => (
                                                <option
                                                    key={currentRoom.id}
                                                    value={currentRoom.id}
                                                >
                                                    Room{" "}
                                                    {currentRoom.room_number}{" "}
                                                    —{" "}
                                                    {formatCurrency(
                                                        currentRoom.rent
                                                    )}
                                                </option>
                                            ))}
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="joiningDate"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Joining Date
                                    </label>

                                    <input
                                        id="joiningDate"
                                        type="date"
                                        value={joiningDate}
                                        onChange={(e) =>
                                            setJoiningDate(e.target.value)
                                        }
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label
                                            htmlFor="deposit"
                                            className="mb-2 block text-sm font-semibold text-slate-700"
                                        >
                                            Initial Security Deposit
                                        </label>

                                        <input
                                            id="deposit"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={initialSecurityDeposit}
                                            onChange={(e) =>
                                                setInitialSecurityDeposit(
                                                    e.target.value
                                                )
                                            }
                                            placeholder="10000"
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="people"
                                            className="mb-2 block text-sm font-semibold text-slate-700"
                                        >
                                            People
                                        </label>

                                        <input
                                            id="people"
                                            type="number"
                                            min="1"
                                            value={numberOfPeople}
                                            onChange={(e) =>
                                                setNumberOfPeople(
                                                    e.target.value
                                                )
                                            }
                                            placeholder="1"
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="flex-1 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {saving
                                            ? "Saving..."
                                            : editingTenantId
                                              ? "Update Tenant"
                                              : "Add Tenant"}
                                    </button>

                                    {editingTenantId && (
                                        <button
                                            type="button"
                                            onClick={clearForm}
                                            className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>
                        </section>
                    )}

                    <section
                        className={`rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 ${
                            showInactive ? "lg:col-span-3" : "lg:col-span-2"
                        }`}
                    >
                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-slate-900">
                                {showInactive
                                    ? "Previous Tenants"
                                    : "Active Tenants"}
                            </h2>

                            <p className="mt-1 text-sm text-slate-600">
                                {displayedTenants.length} tenant
                                {displayedTenants.length !== 1 ? "s" : ""}{" "}
                                shown.
                            </p>
                        </div>

                        {displayedTenants.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
                                <p className="text-lg font-semibold text-slate-700">
                                    No{" "}
                                    {showInactive ? "previous" : "active"}{" "}
                                    tenants found
                                </p>

                                <p className="mt-1 text-sm text-slate-500">
                                    {showInactive
                                        ? "Tenants marked as left will appear here."
                                        : "Use the form to add your first tenant."}
                                </p>
                            </div>
                        ) : (
                            <div className="grid gap-5 md:grid-cols-2">
                                {[...displayedTenants]
                                    .sort((a, b) =>
                                        (a.room_number || "").localeCompare(
                                            b.room_number || "",
                                            undefined,
                                            { numeric: true, sensitivity: "base" }
                                        )
                                    )
                                    .map((tenant) => (
                                    <article
                                        key={tenant.id}
                                        className="rounded-xl border border-slate-200 p-5 transition hover:border-indigo-200 hover:shadow-md"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <p className="text-sm font-medium text-indigo-600">
                                                    Tenant #{tenant.id}
                                                </p>

                                                <h3 className="mt-1 text-xl font-bold text-slate-900">
                                                    {getUsername(tenant.user)}
                                                </h3>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    Room{" "}
                                                    {getRoomNumber(
                                                        tenant.room
                                                    )}
                                                </p>
                                            </div>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-bold ${
                                                    tenant.is_active
                                                        ? "bg-emerald-100 text-emerald-700"
                                                        : "bg-slate-100 text-slate-600"
                                                }`}
                                            >
                                                {tenant.is_active
                                                    ? "Active"
                                                    : "Left"}
                                            </span>
                                        </div>

                                        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                                            <div>
                                                <p className="text-xs font-medium uppercase text-slate-500">
                                                    Monthly Rent
                                                </p>
                                                <p className="mt-1 font-bold text-slate-800">
                                                    {formatCurrency(
                                                        tenant.monthly_rent
                                                    )}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium uppercase text-slate-500">
                                                    People
                                                </p>
                                                <p className="mt-1 font-bold text-slate-800">
                                                    {tenant.number_of_people}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium uppercase text-slate-500">
                                                    Security Balance
                                                </p>
                                                <p className="mt-1 font-bold text-slate-800">
                                                    {formatCurrency(
                                                        tenant.security_balance
                                                    )}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium uppercase text-slate-500">
                                                    Initial Deposit
                                                </p>
                                                <p className="mt-1 font-bold text-slate-800">
                                                    {formatCurrency(
                                                        tenant.initial_security_deposit
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-5 border-t border-slate-100 pt-4 text-sm">
                                            <div className="flex justify-between gap-4">
                                                <span className="text-slate-500">
                                                    Joining Date
                                                </span>
                                                <span className="font-medium text-slate-800">
                                                    {tenant.joining_date}
                                                </span>
                                            </div>

                                            <div className="mt-2 flex justify-between gap-4">
                                                <span className="text-slate-500">
                                                    Leaving Date
                                                </span>
                                                <span className="font-medium text-slate-800">
                                                    {tenant.leaving_date ||
                                                        "Still living"}
                                                </span>
                                            </div>
                                        </div>

                                        {!showInactive && (
                                            <div className="mt-5 grid grid-cols-2 gap-3">
                                                <button
                                                    onClick={() =>
                                                        handleEdit(tenant)
                                                    }
                                                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        handleLeave(tenant.id)
                                                    }
                                                    disabled={
                                                        leavingId === tenant.id
                                                    }
                                                    className="rounded-lg bg-rose-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    {leavingId === tenant.id
                                                        ? "Updating..."
                                                        : "Mark as Left"}
                                                </button>
                                            </div>
                                        )}
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}

export default Tenants;