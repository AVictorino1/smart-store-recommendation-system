import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";

function ProtectedRoute() {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        // Escuchar cambios en la autenticación
        const { data: { subscription }} = supabase.auth.onAuthStateChange((_event, session) => {
            if (mounted) {
                setSession(session);
                setLoading(false);
            }
        });

        // Comprobar si ya existe una sesión
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (mounted) {
                setSession(session);
                setLoading(false);
            }
        });

        // Limpiar la suscripción al desmontar el componente
        return () => {
            mounted = false;
            subscription.unsubscribe();
        };

    }, []);

    // Mientras comprobamos la sesión
    if (loading) {
        return <p>Verificando sesión...</p>;
    }

    // Si no hay sesión, redirigir al login
    if (!session) {
        return <Navigate to="/login" replace />;
    }

    // Si hay sesión, mostrar la ruta solicitada
    return <Outlet />;
}

export default ProtectedRoute;