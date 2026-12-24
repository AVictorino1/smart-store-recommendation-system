
import { useState, useEffect } from "react";
import ChatWindow from "./components/ChatWindow"
function WhatsappSection({ getConvHistory }) {
    const [history, setHistory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function getHistory() {
            try {
                setLoading(true);

                const data = await getConvHistory("whatsapp:+50557171904");

                console.log("Historial recibido:", data);
                setHistory(data);

            } catch (err) {
                console.error("Error obteniendo historial:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        getHistory();
    }, [getConvHistory]);

    if (loading) return <p>Cargando historial...</p>;

    if (error) return <p>Error: {error}</p>;

    return (
        <div>
            <h2>Historial de conversaciones</h2>
            <ChatWindow messages={history}></ChatWindow>
            
        </div>
    );
}

export default WhatsappSection;
