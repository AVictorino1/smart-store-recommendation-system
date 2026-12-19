import styles from './AuthLayout.module.css'

function AuthLayout({ title, description, children, footer }) {
    return (
        <main className={styles.authPage}>
            <div className={styles.authContainer}>

                
                <div className={styles.brand}>
                    {/*<div className={styles.brandIcon}>S</div>*/}
                    <span className={styles.brandName}>MyOffice</span>
                </div>

                
                <section className={styles.authCard}>

                    <div className={styles.authHeader}>
                        <h1 className={styles.title}>{title}</h1>
                        <p className={styles.description}>{description}</p>
                    </div>

                    <div className={styles.authContent}>
                        {children}
                    </div>

                    {footer && (
                        <div className={styles.authFooter}>
                            {footer}
                        </div>
                    )}

                </section>

                <p className={styles.copyright}>
                    © {new Date().getFullYear()} MyOffice
                </p>

            </div>
        </main>
    )
}

export default AuthLayout