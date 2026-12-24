import { useState, useEffect, useRef } from "react"
import styles from './Products.module.css'
import { BsPencilSquare, BsArrowDownUp, BsFunnel } from "react-icons/bs";
import ProductModal from "../ProductModal/ProductModal";
import { FaWhatsapp, FaInstagram, FaFacebook, FaTiktok } from "react-icons/fa";
import ImageViewer from "./ImageViewer";
import ExportButton from "../ExportButton/ExportButton";
import SearchBar from "../SearchBar/SearchBar";
import { useSearch } from "../../context/SearchContext"
import { FiSend } from "react-icons/fi";
import NewProductButton from "../NewProductButton/NewProductButton";



const orderOptions =  [
            { label: "Nombre: A-Z", value: "ALPHA", group: "Nombre" },
            { label: "Nombre: Z-A", value: "REVERSE", group: "Nombre" },
            { label: "Inventario: menor a mayor", value: "STOCK_ASC", group: "Inventario" },
            { label: "Inventario: mayor a menor", value: "STOCK_DESC", group: "Inventario" },
            { label: "Precio: menor a mayor", value: "PRICE_ASC", group: "Precio" },
            { label: "Precio: mayor a menor", value: "PRICE_DESC", group: "Precio" },
        ]
    



function Products({products, loading, error, handleProductDelete, handleProductUpdated, handleProductCreated, category="Category", filter="all"}){
    
    const [showPublish, setShowPublish] = useState(false);
    const [order, setOrder] = useState("ALPHA");
    const [showModal, setShowModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [expandedDescriptions, setExpandedDescriptions] = useState([])
    const [selectedIds, setSelectedIds] = useState([]);
    const [selectedImage, setSelectedImage] = useState(null);
    const [showSortMenu, setShowSortMenu] = useState(false)
    const sortMenuRef = useRef(null)
    const [showFilterMenu, setShowFilterMenu] = useState(false)
    const [activeTab, setActiveTab] = useState("todos")
    const [searchBarQuery, setSearchBarQuery] = useState("")
    const { query, aiResults } = useSearch()

    console.log("SE EJECTUTA PRODUCTS")
    const headers = [
        "ID",
        "Nombre",
        "Precio",
        "Inventario",
        "Descripción",
        "Imagen"
    ]

    const rows = products.map(product => [
        product.id,
        product.name,
        product.price,
        product.stock,
        product.description,
        product.image_url
    ])

    const [filters, setFilters] = useState({
        minPrice: "",
        maxPrice: "",
        minStock: "",
        maxStock: "",
        publicados: false,
        disponibles: false,
        agotados: false,
        hasImage: false,
    })

    function updateFilter(name, value) {
        setFilters(prev => ({
            ...prev,
            [name]: value,
        }))
    }

    function clearFilters() {
        setFilters({
            minPrice: "",
            maxPrice: "",
            minStock: "",
            maxStock: "",
            publicados: false,
            disponibles: false,
            agotados: false,
            hasImage: false,
        })
    }

    const filterMenuRef = useRef(null)

    useEffect(() => {
        if (!showFilterMenu) return

        function handleOutsideClick(event) {
            if (
                filterMenuRef.current &&
                !filterMenuRef.current.contains(event.target)
            ) {
                setShowFilterMenu(false)
            }
        }

        function handleEscape(event) {
            if (event.key === "Escape") {
                setShowFilterMenu(false)
            }
        }

        document.addEventListener("mousedown", handleOutsideClick)
        document.addEventListener("keydown", handleEscape)

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick)
            document.removeEventListener("keydown", handleEscape)
        }
    }, [showFilterMenu])
    useEffect(() => {
            if (!showSortMenu) return

            function handleClickOutside(event) {
                if (
                    sortMenuRef.current &&
                    !sortMenuRef.current.contains(event.target)
                ) {
                    setShowSortMenu(false)
                }
            }

            function handleEscape(event) {
                if (event.key === "Escape") {
                    setShowSortMenu(false)
                }
            }

            document.addEventListener("mousedown", handleClickOutside)
            document.addEventListener("keydown", handleEscape)

            return () => {
                document.removeEventListener("mousedown", handleClickOutside)
                document.removeEventListener("keydown", handleEscape)
            }
        }, [showSortMenu])
    

    let processed = aiResults !== null
        ? aiResults
        : [...products].filter(p => {
            if (!query || query.length < 3) return true
            const q = query.toLowerCase()
            return (
                (p.name || "").toLowerCase().includes(q) ||
                (p.brand || "").toLowerCase().includes(q) ||
                (p.color || "").toLowerCase().includes(q) ||
                (p.description || "").toLowerCase().includes(q)
            )
        })

   
    function toggleSelect(id) {
    setSelectedIds(prev =>
        prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
    }

    function toggleSelectAll() {
        if (selectedIds.length === processed.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(processed.map(p => p.id));
        }
    }

    const isAllSelected = processed.length > 0 && selectedIds.length === processed.length;

    function toggleDescriptions(id){
        setExpandedDescriptions(prev => (prev.includes(id) ? prev.filter(x => x !== id):  [...prev, id]));
    }

    function updateProduct(updated){
        handleProductUpdated(updated);
        setSelectedProduct(updated);
    }
    switch (order) {
        case "ALPHA":
            processed.sort((a, b) =>
                (a.name || "").localeCompare(b.name || "")
            )
            break

        case "REVERSE":
            processed.sort((a, b) =>
                (b.name || "").localeCompare(a.name || "")
            )
            break

        case "STOCK_ASC":
            processed.sort((a, b) =>
                (Number(a.stock) || 0) - (Number(b.stock) || 0)
            )
            break

        case "STOCK_DESC":
            processed.sort((a, b) =>
                (Number(b.stock) || 0) - (Number(a.stock) || 0)
            )
            break

        case "PRICE_ASC":
            processed.sort((a, b) =>
                (Number(a.price) || 0) - (Number(b.price) || 0)
            )
            break

        case "PRICE_DESC":
            processed.sort((a, b) =>
                (Number(b.price) || 0) - (Number(a.price) || 0)
            )
            break

        default:
            break
    }
    processed = processed.filter(product => {
        const price = Number(product.price) || 0
        const stock = Number(product.stock) || 0
    
        const publicado_c = JSON.parse(product.published_on)
        const stock_c = parseInt(product.stock)

        console.log(typeof publicado_c)

        if (filters.publicados && publicado_c.length == 0){
            return false
        }

        if (filters.disponibles && stock_c == 0){
            return false
        }
        if (filters.agotados && stock_c != 0){
            return false
        }

        

        if (filters.minPrice !== "" && price < Number(filters.minPrice)) {
            return false
        }

        if (filters.maxPrice !== "" && price > Number(filters.maxPrice)) {
            return false
        }

        if (filters.minStock !== "" && stock < Number(filters.minStock)) {
            return false
        }

        if (filters.maxStock !== "" && stock > Number(filters.maxStock)) {
            return false
        }

        if (filters.hasImage && !product.image_url) {
            return false
        }

        return true
    })

    

    useEffect(() => {
        if (showModal){
            document.body.style.overflow = "hidden";
        }
        else{
            document.body.style.overflow = "";
        }

         return () => {
        document.body.style.overflow = ""
        }
    }, [showModal])
    


    

    return (<>
    {selectedImage && (
        <ImageViewer
            src={selectedImage}
            alt="Imagen del producto"
            onClose={() => setSelectedImage(null)}
        />
    )}
    {showModal && <ProductModal handleProductDelete={handleProductDelete} handleProductUpdated={handleProductUpdated} handleProductCreated={handleProductCreated} onSave={updated => {updateProduct(updated);}} close={() => setShowModal(false)} product={selectedProduct} modal={{type:"edit", updatedOnCreation: false}}> </ProductModal>}
    
    <br></br>
    <div className={styles.divtabla}>

        <div className={styles.topRow}>
            <div className={styles.filterTabs}>
                <button
                    className={`${styles.tabButton} ${activeTab === "todos" ? styles.tabButtonActive : ""}`}
                    onClick={() => {
                        setActiveTab("todos")
                        clearFilters()
                    }}
                >
                    Todos
                </button>

                <button
                    className={`${styles.tabButton} ${activeTab === "publicados" ? styles.tabButtonActive : ""}`}
                    onClick={() => {
                        setActiveTab("publicados")
                        clearFilters()
                        updateFilter("publicados", true)
                    }}
                >
                    Publicados
                </button>

                <button
                    className={`${styles.tabButton} ${activeTab === "disponibles" ? styles.tabButtonActive : ""}`}
                    onClick={() => {
                        setActiveTab("disponibles")
                        clearFilters()
                        updateFilter("disponibles", true)
                    }}
                >
                    Disponibles
                </button>

                <button
                    className={`${styles.tabButton} ${activeTab === "agotados" ? styles.tabButtonActive : ""}`}
                    onClick={() => {
                        setActiveTab("agotados")
                        clearFilters()
                        updateFilter("agotados", true)
                    }}
                >
                    Agotados
                </button>

                <button
                    className={`${styles.tabButton} ${activeTab === "otros" ? styles.tabButtonActive : ""}`}
                    onClick={() => setActiveTab("otros")}
                >
                    ...
                </button>
            </div>

            <div className={styles.rightControls}>
                {selectedIds.length > 0 && (
                    <span className={styles.selectionCount}>{selectedIds.length} seleccionado(s)</span>
                )}
                
                <div className={styles.toolbarActions}>
                    
                    <NewProductButton
                        handleProductCreated={handleProductCreated}
                        handleProductUpdated={handleProductUpdated}
                    />
                    
                    <div className={styles.actionDivider}></div>
                <div className={styles.toolbar}>
                    
                    <div className={styles.sortWrapper} ref={sortMenuRef}>
                        <button
                            type="button"
                            className={`${styles.iconButton} ${
                                showSortMenu ? styles.iconButtonActive : ""
                            }`}
                            title="Ordenar productos"
                            aria-label="Ordenar productos"
                            aria-expanded={showSortMenu}
                            onClick={() => setShowSortMenu(prev => !prev)}
                        >
                            <BsArrowDownUp />
                        </button>

                        {showSortMenu && (
                            <div className={styles.sortMenu}>
                                <div className={styles.sortMenuHeader}>
                                    <span className={styles.sortMenuTitle}>
                                        Ordenar por
                                    </span>

                                    <button
                                        type="button"
                                        className={styles.sortClose}
                                        onClick={() => setShowSortMenu(false)}
                                        aria-label="Cerrar menú"
                                    >
                                        ×
                                    </button>
                                </div>

                                <div className={styles.sortOptions}>
                                    {orderOptions.map(option => (
                                        <label
                                            key={option.value}
                                            className={`${styles.sortOption} ${
                                                order === option.value
                                                    ? styles.sortOptionSelected
                                                    : ""
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="productOrder"
                                                value={option.value}
                                                checked={order === option.value}
                                                onChange={() => {
                                                    setOrder(option.value)
                                                    setShowSortMenu(false)
                                                }}
                                            />

                                            <span>{option.label}</span>
                                        </label>
                                    ))}
                                </div>

                                <div className={styles.sortMenuFooter}>
                                    <button
                                        type="button"
                                        className={styles.sortReset}
                                        onClick={() => {
                                            setOrder("ALPHA")
                                            setShowSortMenu(false)
                                        }}
                                    >
                                        Restablecer
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                    <div className={styles.filterWrapper} ref={filterMenuRef}>
              
                        <button
                            type="button"
                            className={`${styles.iconButton} ${
                                showFilterMenu ? styles.iconButtonActive : ""
                            }`}
                            title="Filtrar productos"
                            aria-label="Filtrar productos"
                            aria-expanded={showFilterMenu}
                            onClick={() => setShowFilterMenu(prev => !prev)}
                        >
                            <BsFunnel />
                        </button>

                        {showFilterMenu && (
                            <div className={styles.filterMenu}>
                                <div className={styles.filterMenuHeader}>
                                    <span className={styles.filterMenuTitle}>
                                        Filtrar productos
                                    </span>

                                    <button
                                        type="button"
                                        className={styles.filterClose}
                                        onClick={() => setShowFilterMenu(false)}
                                        aria-label="Cerrar filtros"
                                    >
                                        ×
                                    </button>
                                </div>

                                <div className={styles.filterMenuBody}>
                                    <div className={styles.filterGroup}>
                                        <span className={styles.filterLabel}>Precio (C$)</span>

                                        <div className={styles.filterInputs}>
                                            <input
                                                type="number"
                                                min="0"
                                                placeholder="Mínimo"
                                                value={filters.minPrice}
                                                onChange={e =>
                                                    updateFilter("minPrice", e.target.value)
                                                }
                                            />

                                            <input
                                                type="number"
                                                min="0"
                                                placeholder="Máximo"
                                                value={filters.maxPrice}
                                                onChange={e =>
                                                    updateFilter("maxPrice", e.target.value)
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div className={styles.filterGroup}>
                                        <span className={styles.filterLabel}>Inventario</span>

                                        <div className={styles.filterInputs}>
                                            <input
                                                type="number"
                                                min="0"
                                                placeholder="Mínimo"
                                                value={filters.minStock}
                                                onChange={e =>
                                                    updateFilter("minStock", e.target.value)
                                                }
                                            />

                                            <input
                                                type="number"
                                                min="0"
                                                placeholder="Máximo"
                                                value={filters.maxStock}
                                                onChange={e =>
                                                    updateFilter("maxStock", e.target.value)
                                                }
                                            />
                                        </div>
                                    </div>

                                    <label className={styles.filterCheckbox}>
                                        <input
                                            type="checkbox"
                                            checked={filters.hasImage}
                                            onChange={e =>
                                                updateFilter("hasImage", e.target.checked)
                                            }
                                        />
                                        Solo productos con imagen
                                    </label>
                                </div>

                                <div className={styles.filterMenuFooter}>
                                    <button
                                        type="button"
                                        className={styles.filterReset}
                                        onClick={clearFilters}
                                    >
                                        Limpiar
                                    </button>

                                    <button
                                        type="button"
                                        className={styles.filterApply}
                                        onClick={() => setShowFilterMenu(false)}
                                    >
                                        Ver resultados
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                    <div className={styles.exportRow}>
                        
                        <ExportButton
                            headers={headers}
                            rows={rows}
                        />
                        
                    </div>
                    <button
                        className={styles.publishButton}
                        onClick={() => setShowPublish(true)}
                    >
                        <FiSend className={styles.publishIcon} />
                        <span>Publicar</span>
                        {selectedIds.length > 0 && (
                            <span className={styles.publishCount}>{selectedIds.length}</span>
                        )}
                    </button>

                </div>
            </div>
        </div>
        </div>

        <div className={styles.tableCard}>
            <table className={styles.products}>
                <thead>
                    <tr className={styles.columnsNames}>
                        <th className={`${styles.thCheckbox} ${styles.th}`}>
                            <input
                                type="checkbox"
                                checked={isAllSelected}
                                onChange={toggleSelectAll}
                            />
                        </th>
                        <th className={styles.th}></th>
                        <th className={styles.th}>Producto</th>
                        <th className={styles.th}>Precio</th>
                        <th className={styles.th}>Inventario</th>
                        <th className={styles.th}>Descripción</th>
                        <th className={styles.th}></th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan={7} className={styles.statusCell}>
                                <div className={styles.statusContainer}>
                                    <div className={styles.spinner}></div>
                                    <p>Cargando productos...</p>
                                </div>
                            </td>
                        </tr>
                    ) : error ? (
                        <tr>
                            <td colSpan={7} className={styles.statusCell}>
                                <div className={styles.statusContainer}>
                                    <p className={styles.errorMessage}>
                                        Error al cargar productos: {error}
                                    </p>
                                </div>
                            </td>
                        </tr>
                    ) : (
                        processed.map(product => (
                            <tr className={styles.row} key={product.id}>
                                <td className={styles.tdCheckbox}>
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.includes(product.id)}
                                        onChange={() => toggleSelect(product.id)}
                                    />
                                </td>

                                <td className={styles.td}>
                                    {product.image_url && (
                                        <div className={styles.imageCellWrapper}>
                                            <button
                                                type="button"
                                                className={styles.imagePreviewButton}
                                                onClick={() => setSelectedImage(product.image_url)}
                                                aria-label={`Ampliar imagen de ${product.name}`}
                                            >
                                                <img
                                                    className={styles.image_logo}
                                                    src={product.image_url}
                                                    alt={product.name}
                                                />
                                            </button>

                                            {(() => {
                                                const networks = JSON.parse(product.published_on || "[]");

                                                if (networks.length === 0) return null;

                                                return (
                                                    <div className={styles.publishedBadge}>
                                                        {networks.includes("instagram") && (
                                                            <FaInstagram className={styles.badgeIcon} />
                                                        )}
                                                        {networks.includes("facebook") && (
                                                            <FaFacebook className={styles.badgeIcon} />
                                                        )}
                                                        {networks.includes("whatsapp") && (
                                                            <FaWhatsapp className={styles.badgeIcon} />
                                                        )}
                                                        {networks.includes("tiktok") && (
                                                            <FaTiktok className={styles.badgeIcon} />
                                                        )}
                                                    </div>
                                                );
                                            })()}

                                            {parseInt(product.stock) === 0 ? (
                                                <span className={styles.outOfStockBadge}>
                                                    Agotado
                                                </span>
                                            ) : (
                                                <span className={styles.availableBadge}>
                                                    Disponible
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </td>

                                <td className={styles.td}>
                                    {product.name}
                                </td>

                                <td className={`${styles.td} ${styles.tdPrice}`}>
                                    C${product.price}
                                </td>

                                <td className={styles.td}>
                                    {product.stock}
                                </td>

                                <td className={`${styles.td} ${styles.descriptionTd}`}>
                                    <div className={styles.descriptionCell}>
                                        {expandedDescriptions.includes(product.id) ? (
                                            <>
                                                <span className={styles.descriptionFull}>
                                                    {product.description}
                                                </span>

                                                <button
                                                    className={styles.descToggle}
                                                    onClick={() => toggleDescriptions(product.id)}
                                                >
                                                    Mostrar menos
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <span className={styles.descriptionTruncated}>
                                                    {product.description}
                                                </span>

                                                <button
                                                    className={styles.descToggleHover}
                                                    onClick={() => toggleDescriptions(product.id)}
                                                >
                                                    Mostrar todo
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>

                                <td className={styles.action}>
                                    <BsPencilSquare
                                        className={styles.edit}
                                        onClick={() => {
                                            console.log("CLICK DETECTADO");
                                            setSelectedProduct(product);
                                            setShowModal(true);
                                        }}
                                    />
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
                
            </table>
        </div>

    </div>
    <br></br>
    </>);
}


export default Products