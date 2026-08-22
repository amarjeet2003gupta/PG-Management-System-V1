import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;

function ProtectedRoute({ children, requiredRole }) {
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [decodedToken, setDecodedToken] = useState(null);

    useEffect(() => {
        const checkAuthentication = async () => {
            const accessToken = localStorage.getItem("access");
            const refreshToken = localStorage.getItem("refresh");

            if (!accessToken || !refreshToken) {
                setCheckingAuth(false);
                return;
            }

            try {
                const decoded = jwtDecode(accessToken);

                // Access token is still valid
                if (decoded.exp * 1000 > Date.now()) {
                    setDecodedToken(decoded);
                    setIsAuthenticated(true);
                    setCheckingAuth(false);
                    return;
                }

                // Access token expired → use refresh token
                const response = await fetch(
                    `${BASE_URL}/api/accounts/refresh/`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            refresh: refreshToken,
                        }),
                    }
                );

                if (!response.ok) {
                    localStorage.removeItem("access");
                    localStorage.removeItem("refresh");
                    setCheckingAuth(false);
                    return;
                }

                const data = await response.json();

                localStorage.setItem("access", data.access);

                const newDecodedToken = jwtDecode(data.access);

                setDecodedToken(newDecodedToken);
                setIsAuthenticated(true);
            } catch (error) {
                localStorage.removeItem("access");
                localStorage.removeItem("refresh");
            } finally {
                setCheckingAuth(false);
            }
        };

        checkAuthentication();
    }, []);

    if (checkingAuth) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p>Checking authentication...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (
        requiredRole &&
        decodedToken &&
        decodedToken.role !== requiredRole
    ) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;