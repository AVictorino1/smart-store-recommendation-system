import styles from './Footer.module.css'
function Footer(){
    return (
        <footer>
            <p className={styles.copyright}>
                    © {new Date().getFullYear()} MyOffice
            </p>
        </footer>
    );
}

export default Footer