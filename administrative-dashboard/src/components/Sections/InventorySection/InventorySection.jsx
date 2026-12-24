
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from 'react-router-dom'
import Products from "../../Products_table/Products";
import styles from "./InventorySection.module.css";


const STORE_NAME = "Mi Tienda";
console.log("INVENTARIO ACTIVO")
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

function InventorySection({ products, error, loading, get_business, handleProductDelete,handleProductUpdated,handleProductCreated}) {

    const [noBusiness, setNoBusiness] = useState(false);
    const navigate = useNavigate();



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


    let content;
    if (error) {
        content = <p>{error}</p>
    }
    else {
        console.log(`CONTENT EN INVENTORY ${products}`)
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

        </>
    );
}

export default InventorySection;
