import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import Rooms from "./pages/Rooms";
import Tenants from "./pages/Tenants";
import TenantDashboard from "./pages/TenantDashboard";
import Users from "./pages/Users";

import ProtectedRoute from "./ProtectedRoute";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Login */}
                <Route
                    path="/login"
                    element={<Login />}
                />

                {/* Admin Dashboard */}
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute requiredRole="admin">
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Admin Rooms */}
                <Route
                    path="/admin/rooms"
                    element={
                        <ProtectedRoute requiredRole="admin">
                            <Rooms />
                        </ProtectedRoute>
                    }
                />

                {/* Admin Tenants */}
                <Route
                    path="/admin/tenants"
                    element={
                        <ProtectedRoute requiredRole="admin">
                            <Tenants />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/users"
                    element={
                        <ProtectedRoute requiredRole="admin">
                            <Users />
                        </ProtectedRoute>
                    }    
                />

                {/* Tenant Dashboard */}
                <Route
                    path="/tenant"
                    element={
                        <ProtectedRoute requiredRole="user">
                            <TenantDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Any unknown URL */}
                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;