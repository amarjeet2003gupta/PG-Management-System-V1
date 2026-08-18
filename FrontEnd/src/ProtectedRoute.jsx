import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

function ProtectedRoute({ children, requiredRole }) {
    const token = localStorage.getItem("access");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    try {
        const decodedToken = jwtDecode(token);

        if (decodedToken.exp * 1000 < Date.now()) {
            localStorage.removeItem("access");
            localStorage.removeItem("refresh");

            return <Navigate to="/login" replace />;
        }

        if (requiredRole && decodedToken.role !== requiredRole) {
            return <Navigate to="/login" replace />;
        }

        return children;
    } catch (error) {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");

        return <Navigate to="/login" replace />;
    }
}

export default ProtectedRoute;