import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;

function Rooms() {
    const [rooms, setRooms] = useState([]);
    const [roomNumber, setRoomNumber] = useState("");
    const [floor, setFloor] = useState("");
    const [capacity, setCapacity] = useState("");
    const [rent, setRent] = useState("");
    const [editingRoomId, setEditingRoomId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("access");

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(amount);

    const fetchRooms = async () => {
        try {
            const response = await fetch(`${BASE_URL}/api/rooms/`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (response.ok) {
                setRooms(data);
            } else {
                setMessage(data.error || "Could not load rooms.");
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, []);

    const clearForm = () => {
        setEditingRoomId(null);
        setRoomNumber("");
        setFloor("");
        setCapacity("");
        setRent("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setSaving(true);

        const roomData = {
            room_number: roomNumber,
            floor,
            capacity,
            rent,
        };

        try {
            const response = await fetch(
                editingRoomId
                    ? `${BASE_URL}/api/rooms/${editingRoomId}/`
                    : `${BASE_URL}/api/rooms/`,
                {
                    method: editingRoomId ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(roomData),
                }
            );

            const data = await response.json();

            if (response.ok) {
                if (editingRoomId) {
                    setRooms((currentRooms) =>
                        currentRooms.map((room) =>
                            room.id === editingRoomId ? data : room
                        )
                    );
                    setMessage("Room updated successfully.");
                } else {
                    setRooms((currentRooms) => [...currentRooms, data]);
                    setMessage("New room added successfully.");
                }

                clearForm();
            } else {
                setMessage(
                    data.error ||
                        "Could not save the room. Please check the details."
                );
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (room) => {
        setEditingRoomId(room.id);
        setRoomNumber(room.room_number);
        setFloor(room.floor);
        setCapacity(room.capacity);
        setRent(room.rent);
        setMessage("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const handleDelete = async (roomId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this room?"
        );

        if (!confirmed) return;

        setDeletingId(roomId);
        setMessage("");

        try {
            const response = await fetch(
                `${BASE_URL}/api/rooms/${roomId}/`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.ok) {
                setRooms((currentRooms) =>
                    currentRooms.filter((room) => room.id !== roomId)
                );

                setMessage("Room deleted successfully.");

                if (editingRoomId === roomId) {
                    clearForm();
                }
            } else {
                const data = await response.json();
                setMessage(data.error || "Could not delete this room.");
            }
        } catch {
            setMessage("Could not connect to the server.");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                    <div>
                        <p className="text-sm font-medium text-indigo-600">
                            PG Management System
                        </p>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Rooms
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
                        Room Management
                    </h2>
                    <p className="mt-1 text-slate-600">
                        Add rooms and manage room rent, floor, and capacity.
                    </p>
                </div>

                {message && (
                    <div className="mb-6 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-800">
                        {message}
                    </div>
                )}

                <div className="grid gap-8 lg:grid-cols-3">
                    <section className="h-fit rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-1">
                        <div className="mb-6">
                            <p className="text-sm font-medium text-indigo-600">
                                {editingRoomId
                                    ? "Update room details"
                                    : "Create a new room"}
                            </p>
                            <h2 className="mt-1 text-xl font-bold text-slate-900">
                                {editingRoomId ? "Edit Room" : "Add Room"}
                            </h2>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label
                                    htmlFor="roomNumber"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Room Number
                                </label>

                                <input
                                    id="roomNumber"
                                    type="text"
                                    value={roomNumber}
                                    onChange={(e) =>
                                        setRoomNumber(e.target.value)
                                    }
                                    placeholder="Example: 101"
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label
                                        htmlFor="floor"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Floor
                                    </label>

                                    <input
                                        id="floor"
                                        type="number"
                                        min="0"
                                        value={floor}
                                        onChange={(e) =>
                                            setFloor(e.target.value)
                                        }
                                        placeholder="1"
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="capacity"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Capacity
                                    </label>

                                    <input
                                        id="capacity"
                                        type="number"
                                        min="1"
                                        value={capacity}
                                        onChange={(e) =>
                                            setCapacity(e.target.value)
                                        }
                                        placeholder="2"
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="rent"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Monthly Rent
                                </label>

                                <input
                                    id="rent"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={rent}
                                    onChange={(e) =>
                                        setRent(e.target.value)
                                    }
                                    placeholder="Example: 8000"
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingRoomId
                                          ? "Update Room"
                                          : "Add Room"}
                                </button>

                                {editingRoomId && (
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

                    <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    All Rooms
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    {rooms.length} room
                                    {rooms.length !== 1 ? "s" : ""} available
                                    in the system.
                                </p>
                            </div>
                        </div>

                        {loading ? (
                            <p className="py-12 text-center text-slate-500">
                                Loading rooms...
                            </p>
                        ) : rooms.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
                                <p className="text-lg font-semibold text-slate-700">
                                    No rooms added yet
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    Use the form to add your first room.
                                </p>
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {rooms.map((room) => (
                                    <article
                                        key={room.id}
                                        className="rounded-xl border border-slate-200 p-5 transition hover:border-indigo-200 hover:shadow-md"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <p className="text-sm font-medium text-indigo-600">
                                                    Room
                                                </p>
                                                <h3 className="mt-1 text-2xl font-bold text-slate-900">
                                                    {room.room_number}
                                                </h3>
                                            </div>

                                            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                                                Floor {room.floor}
                                            </span>
                                        </div>

                                        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                                            <div>
                                                <p className="text-xs font-medium uppercase text-slate-500">
                                                    Capacity
                                                </p>
                                                <p className="mt-1 font-semibold text-slate-800">
                                                    {room.capacity} people
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium uppercase text-slate-500">
                                                    Monthly Rent
                                                </p>
                                                <p className="mt-1 font-semibold text-slate-800">
                                                    {formatCurrency(room.rent)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-5 grid grid-cols-2 gap-3">
                                            <button
                                                onClick={() =>
                                                    handleEdit(room)
                                                }
                                                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleDelete(room.id)
                                                }
                                                disabled={
                                                    deletingId === room.id
                                                }
                                                className="rounded-lg bg-rose-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {deletingId === room.id
                                                    ? "Deleting..."
                                                    : "Delete"}
                                            </button>
                                        </div>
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

export default Rooms;