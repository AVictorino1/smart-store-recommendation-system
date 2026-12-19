
import { useState } from "react";
import styles from "./CreateShop.module.css";
import { Link, useNavigate } from 'react-router-dom'
import { businessState, newBusiness} from '../../services/businessService'

function CreateShop() {
    const [formData, setFormData] = useState({
        business_name: "",
        business_type: "",
        payment_methods: "",
        shipping_info: "",
        return_policy: "",
        schedule: "",
        contact: "",
        welcome_message: ""
    });
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    function handleChange(e) {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    }

    async function handleSubmit(e) {
        //const bus = await businessSchema();
        //console.log(bus)
        e.preventDefault();

        setError("");


        try {
            setLoading(true);
            await newBusiness(formData);
            const business = await businessState();

            console.log(`bus id ${business.business}`)
            navigate('/')

        } catch (err) {
            setError(err.message || "No se pudo crear la tienda.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className={styles.page}>
            <section className={styles.card}>

                <div className={styles.header}>
                    <h1>Configura tu tienda</h1>

                    <p>
                        Completa la información de tu negocio para
                        comenzar a utilizar Smart Store.
                    </p>
                </div>

                <form
                    className={styles.createShopForm}
                    onSubmit={handleSubmit}
                >

                    <div className={styles.formGrid}>

                        <div className={styles.formGroup}>
                            <label htmlFor="business_name">
                                Nombre de la tienda
                            </label>

                            <input
                                id="business_name"
                                name="business_name"
                                type="text"
                                placeholder="Ej. Torino Fashion"
                                value={formData.business_name}
                                onChange={handleChange}
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="business_type">
                                Tipo de negocio
                            </label>

                            <input
                                id="business_type"
                                name="business_type"
                                type="text"
                                placeholder="Ej. Tienda de ropa"
                                value={formData.business_type}
                                onChange={handleChange}
                                maxLength={50}
                            />
                        </div>

                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="payment_methods">
                            Métodos de pago
                        </label>

                        <textarea
                            id="payment_methods"
                            name="payment_methods"
                            placeholder="Ej. Efectivo, transferencia bancaria, tarjeta..."
                            value={formData.payment_methods}
                            onChange={handleChange}
                            rows={2}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="shipping_info">
                            Información de envíos
                        </label>

                        <textarea
                            id="shipping_info"
                            name="shipping_info"
                            placeholder="Ej. Realizamos envíos a todo el país. El costo depende de la ubicación..."
                            value={formData.shipping_info}
                            onChange={handleChange}
                            rows={3}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="return_policy">
                            Política de cambios y devoluciones
                        </label>

                        <textarea
                            id="return_policy"
                            name="return_policy"
                            placeholder="Describe las condiciones para cambios y devoluciones..."
                            value={formData.return_policy}
                            onChange={handleChange}
                            rows={3}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="schedule">
                            Horario de atención
                        </label>

                        <textarea
                            id="schedule"
                            name="schedule"
                            placeholder="Ej. Lunes a viernes: 8:00 AM - 6:00 PM..."
                            value={formData.schedule}
                            onChange={handleChange}
                            rows={2}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="contact">
                            Información de contacto
                        </label>

                        <textarea
                            id="contact"
                            name="contact"
                            placeholder="Ej. WhatsApp: 8888-8888, Instagram: @mitienda..."
                            value={formData.contact}
                            onChange={handleChange}
                            rows={2}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="welcome_message">
                            Mensaje de bienvenida
                        </label>

                        <textarea
                            id="welcome_message"
                            name="welcome_message"
                            placeholder="Ej. ¡Hola! Gracias por contactar a nuestra tienda. ¿En qué podemos ayudarte?"
                            value={formData.welcome_message}
                            onChange={handleChange}
                            rows={3}
                        />
                    </div>

                    {error && (
                        <p className={styles.errorMessage}>
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={loading}
                    >
                        {loading ? "Creando tienda..." : "Crear mi tienda"}
                    </button>

                </form>
            </section>
        </main>
    );
}

export default CreateShop;
