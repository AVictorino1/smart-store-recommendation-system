
import { useState, useEffect, useRef } from "react";
import NewProductButton from '../NewProductButton/NewProductButton.jsx'
import UserIcon from '../UserIcon/UserIcon.jsx'
import styles from './Header.module.css'
import SearchBar from '../SearchBar/SearchBar.jsx'
import { BsBoxSeam, BsClipboardCheck, BsBarChart, BsGear } from "react-icons/bs";
import { FaWhatsapp, FaInstagram, FaFacebook } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";

const APP_NAME = "Torino";

const NAV_ITEMS = [
    { id: "inventory", label: "Inventario", Icon: BsBoxSeam },
    { id: "orders", label: "Pedidos", Icon: BsClipboardCheck },
    { id: "whatsapp", label: "Gestionar chatbot", Icon: FaWhatsapp },
    { id: "stats", label: "Estadísticas", Icon: BsBarChart },
    { id: "settings", label: "Configuración", Icon: BsGear },
];

const CHANNELS = [
    { id: "whatsapp", label: "WhatsApp", Icon: FaWhatsapp, connected: true },
    { id: "instagram", label: "Instagram", Icon: FaInstagram, connected: false },
    { id: "facebook", label: "Facebook", Icon: FaFacebook, connected: false },
];

function Header({handleProductCreated, handleProductUpdated, setActiveSectionDashboard }) {
    const [activeSection, setActiveSection] = useState("inventory");
    const [menuOpen, setMenuOpen] = useState(false);

    const navigate = useNavigate();
    const menuRef = useRef(null);

    console.log(`Active section: ${activeSection}`)

    async function handleLogout() {
        try {
            const { error } = await supabase.auth.signOut();

            if (error) {
                throw error;
            }

            navigate("/login");

        } catch (error) {
            console.error("Error al cerrar sesión:", error);
        }
    }

    // Cerrar dropdown al hacer clic fuera de él
    useEffect(() => {
        function handleClickOutside(event) {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target)
            ) {
                setMenuOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <header className={styles.Header}>
            <div className={styles.topBar}>
                <div className={styles.brand}>
                    <span className={styles.brandName}>{APP_NAME}</span>
                </div>

                <SearchBar />

                <div className={styles.rightGroup}>
                    <div className={styles.channels} role="group" aria-label="Canales conectados">
                        {CHANNELS.map(({ id, label, Icon, connected }) => (
                            <span
                                key={id}
                                className={`${styles.channel} ${connected ? styles.channelOn : ""}`}
                                title={connected ? `${label} conectado` : `${label} sin conectar`}
                            >
                                <Icon />
                                <span className={styles.channelDot} />
                            </span>
                        ))}
                    </div>

                    {/* User dropdown */}
                    <div className={styles.userMenu} ref={menuRef}>
                        <button
                            type="button"
                            className={styles.userButton}
                            onClick={() => setMenuOpen(prev => !prev)}
                            aria-label="Abrir menú de usuario"
                            aria-expanded={menuOpen}
                            aria-haspopup="true"
                        >
                            <UserIcon />
                        </button>

                        {menuOpen && (
                            <div className={styles.dropdown}>
                                <button
                                    type="button"
                                    className={styles.dropdownItem}
                                    onClick={handleLogout}
                                >
                                    Cerrar sesión
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <nav className={styles.menu} aria-label="Navegación principal">
                <ul className={styles.navList}>
                    {NAV_ITEMS.map(({ id, label, Icon }) => (
                        <li key={id} className={styles.navItem}>
                            <button
                                type="button"
                                className={styles.navLink}
                                aria-current={activeSection === id ? "page" : undefined}
                                onClick={() => {setActiveSection(id); setActiveSectionDashboard(id);}}
                            >
                                <Icon className={styles.navIcon} />
                                {label}
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>
        </header>
    );
}

export default Header;
