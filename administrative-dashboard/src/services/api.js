
import { supabase } from "./supabaseClient";

const API_URL = "http://localhost:8000";

export async function apiFetch(endpoint, options = {}) {
    const {
        data: { session },
        error
    } = await supabase.auth.getSession();

    if (error) {
        throw error;
    }

    if (!session) {
        throw new Error("Debes iniciar sesión.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            ...options.headers,
            Authorization: `Bearer ${session.access_token}`
        }
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Error HTTP ${response.status}`);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}
