
import { useState, useEffect, useMemo } from "react";

import { useNavigate } from 'react-router-dom'

import {
    getProducts,
    deleteProduct
} from "../../services/productService";

import {businessState} from "../../services/businessService";

import Products from "../Products_table/Products";
import Header from "../Header/Header";
import Footer from "../Footer/Footer";

import styles from "./AdministrativeDashboard.module.css";

const STORE_NAME = "Mi Tienda";

function countPublished(product) {
    try {
        const networks = JSON.parse(product.published_on || "[]");
        return networks.length > 0;
    } catch {
        return false;
    }
}

function StatCard({ label, value }) {
    return (
        <div className={styles.statCard}>
            <span className={styles.statValue}>{value}</span>
            <span className={styles.statLabel}>{label}</span>
        </div>
    );
}

function AdministrativeDashboard() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [noBusiness, setNoBusiness] = useState(false);
    const navigate = useNavigate();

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
        async function get_business(){
            const business_state = await businessState();
            console.log(`business_state: ${typeof business_state.has_business}`)
            return (business_state.has_business)
                               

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

    const stats = useMemo(() => {
        const stockOf = p => Number(p.stock) || 0;

        return {
            total: products.length,

            published: products.filter(countPublished).length,

            lowStock: products.filter(
                p => stockOf(p) > 0 && stockOf(p) <= 3
            ).length,

            outOfStock: products.filter(
                p => stockOf(p) === 0
            ).length,
        };
    }, [products]);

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
        content = (
            <Products
                products={products}
                error={error}
                loading={loading}
                handleProductDelete={handleProductDelete}
                handleProductUpdated={handleProductUpdated}
                handleProductCreated={handleProductCreated}
            />
        );
    }
 

    return (
        <>
            <Header
                handleProductCreated={handleProductCreated}
                handleProductUpdated={handleProductUpdated}
        
            />

            <main className={styles.mainContent}>

                <section className={styles.pageHeader}>
                    <div className={styles.pageHeading}>
                        <div>
                            <h1 className={styles.storeName}>
                                {STORE_NAME}
                            </h1>

                            <p className={styles.storeSubtitle}>
                                Resumen de tu inventario
                            </p>
                        </div>
                    </div>

                    <div className={styles.statsRow}>
                        <StatCard
                            label="Productos"
                            value={loading ? "—" : stats.total}
                        />

                        <StatCard
                            label="Publicados"
                            value={loading ? "—" : stats.published}
                        />

                        <StatCard
                            label="Stock bajo"
                            value={loading ? "—" : stats.lowStock}
                        />

                        <StatCard
                            label="Agotados"
                            value={loading ? "—" : stats.outOfStock}
                        />
                    </div>
                </section>

                <section className={styles.productsSection}>
                    {content}
                </section>

                <Footer />

            </main>
        </>
    );
}

export default AdministrativeDashboard;
