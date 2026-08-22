const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;

export const apiFetch = async (url, options = {}) => {
    let accessToken = localStorage.getItem("access");

    const makeRequest = async (token) => {
        return fetch(`${BASE_URL}${url}`, {
            ...options,
            headers: {
                ...options.headers,
                Authorization: `Bearer ${token}`,
            },
        });
    };

    let response = await makeRequest(accessToken);

    // Access token expired
    if (response.status === 401) {
        const refreshToken = localStorage.getItem("refresh");

        if (!refreshToken) {
            localStorage.removeItem("access");
            localStorage.removeItem("refresh");
            window.location.href = "/login";
            return;
        }

        const refreshResponse = await fetch(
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

        if (!refreshResponse.ok) {
            localStorage.removeItem("access");
            localStorage.removeItem("refresh");
            window.location.href = "/login";
            return;
        }

        const data = await refreshResponse.json();

        localStorage.setItem("access", data.access);

        // Retry original request with new access token
        response = await makeRequest(data.access);
    }

    return response;
};