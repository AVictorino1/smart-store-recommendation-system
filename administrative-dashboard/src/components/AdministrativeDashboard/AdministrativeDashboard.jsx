
import { useState, useEffect, useMemo } from "react";

import { useNavigate } from 'react-router-dom'

import {
    getProducts,
    deleteProduct
} from "../../services/productService";

import {businessState} from "../../services/businessService";

import {getConvHistory} from "../../services/whatsappService";

import Products from "../Products_table/Products";
import Header from "../Header/Header";
import Footer from "../Footer/Footer";
import InventorySection from "../Sections/InventorySection/InventorySection";
import WhatsappSection from "../Sections/WhatsappSection/WhatsappSection";
import styles from "./AdministrativeDashboard.module.css";



function AdministrativeDashboard() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeSection, setActiveSection] = useState("inventory");
    const [noBusiness, setNoBusiness] = useState(false);
    const navigate = useNavigate();

    async function get_business(){
            const business_state = await businessState();
            console.log(`business_state: ${typeof business_state.has_business}`)
            return (business_state.has_business)
                               

                    }

    useEffect(() => {
        let cancelled = false;
        async function loadProducts() {
            try {
                setLoading(true);
                setError(null);

                const data = await getProducts();

                if (!cancelled) {
                    setProducts(data);
                }

            } catch (err) {
                if (!cancelled) {
                    setError(err.message);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }


        
        async function initializeDashboard() {
            try {
                const businessExists = await get_business();

                if (cancelled) return;

                if (businessExists) {
                    console.log("Se ejecuta loadProducts");
                    await loadProducts();
                } else {
                    setNoBusiness(true);
                    setLoading(false);
                    console.log("El usuario no tiene una tienda");
                }

            } catch (err) {
                if (!cancelled) {
                    setError(err.message);
                }
            }
        }

        initializeDashboard();

        return () => {
            cancelled = true;
        };
    }, []);

    


    function handleProductUpdated(updated) {
        setProducts(prev =>
            prev.map(p => p.id === updated.id ? updated : p)
        );
    }

    function handleProductCreated(created) {
        setProducts(prev => [...prev, created]);
    }

    async function handleProductDelete(id) {
        try {
            await deleteProduct(id);

            setProducts(prev =>
                prev.filter(p => p.id !== id)
            );

        } catch (error) {
            console.error("Error al eliminar producto:", error);
        }
    }

    const sections = {
    "inventory" : <InventorySection
                products={products}
                error={error}
                loading={loading}
                handleProductDelete={handleProductDelete}
                handleProductUpdated={handleProductUpdated}
                handleProductCreated={handleProductCreated}
                get_business = {get_business}
            />,
        "whatsapp" : <WhatsappSection getConvHistory={getConvHistory}/>
    }

    let content;
    if (noBusiness) {
        content = (<div className={styles.noBusinessWarning}>
            <h3 >Aún no has creado tu tienda. <span className={styles.salto}>¡Crea tu tienda y añade productos!</span> </h3>
            <button onClick={() => navigate('/create-shop')}>Crear Tienda</button>
            </div>)
    }
    else if (error) {
        content = <p>{error}</p>
    }
    else {
        content = sections[activeSection]
        
    }

    console.log(`CONTENT ${content}`)
 

    return (
        <>
            <main className={styles.mainContent}>
            <Header
                handleProductCreated={handleProductCreated}
                handleProductUpdated={handleProductUpdated}
                setActiveSectionDashboard={setActiveSection}
        
            />

            {content}

            <Footer />
            </main>

        </>
    );
}

export default AdministrativeDashboard;
