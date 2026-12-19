import { useState, useEffect, useRef } from "react";
import styles from "./EditProductModal.module.css";
import { BsPencilSquare } from "react-icons/bs";
import { updateProductPartial } from "../../services/productService";
import { newProduct } from "../../services/productService";
import { businessSchema} from "../../services/businessService";
import PopUpModalF from "../PopUp/PopUpModal";
import { uploadProductImage } from '../../services/imageService'

const EXCLUDED_FIELDS = ["id", "image_url", "style", "usage", "tags", "published_on", "fit"];
const PRIMARY_FIELDS = ["name", "stock", "price", "size", "description", "color"];

// fixed options for dropdown fields
const FIELD_OPTIONS = {
    age_group: ["niño", "juvenil", "adulto", "adulto mayor"],
    gender: ["hombre", "mujer", "unisex"],
    fabric: ["algodon", "poliester", "lana", "denim", "rayon", "spandex", "fleece", "lino"],
    category: ["tops", "bottoms"],
    subcategory: [
        "tshirt", "shirt", "tank_top", "sweatshirt", "turtleneck",
        "tuxedo", "sweater", "polo", "henley_shirt", "vneck_shirt",
        "tube_top", "sports_bra", "jeans", "joggers", "shorts",
        "cargo_pants", "dress_pants", "leggings", "skirt",
        "sweatpants", "chinos", "track_pants"
    ]
}


// maps the Spanish color names stored in the DB to real CSS colors
const COLOR_MAP = {
    blanco: "#ffffff",
    negro: "#111111",
    gris: "#9ca3af",
    azul: "#2563eb",
    celeste: "#7dd3fc",
    rojo: "#dc2626",
    verde: "#16a34a",
    amarillo: "#facc15",
    morado: "#7c3aed",
    rosado: "#f9a8d4",
    beige: "#d6c3a1",
    cafe: "#6f4e37",
};

function ColorSelect({ name, value, onChange, className }) {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    function handleSelect(color) {
        onChange({ target: { name, value: color } });
        setOpen(false);
    }

    return (
        <div className={styles.colorSelect} ref={wrapperRef}>
            <button
                type="button"
                className={`${className} ${styles.colorTrigger}`}
                onClick={() => setOpen(!open)}
            >
                <span
                    className={styles.swatch}
                    style={{ background: COLOR_MAP[value] ?? "transparent" }}
                />
                <span className={styles.colorLabel}>{value || "Seleccionar..."}</span>
                <span className={`${styles.colorArrow} ${open ? styles.colorArrowOpen : ""}`}>▾</span>
            </button>

            {open && (
                <ul className={styles.colorMenu}>
                    {Object.entries(COLOR_MAP).map(([color, hex]) => (
                        <li
                            key={color}
                            className={`${styles.colorOption} ${color === value ? styles.colorOptionSelected : ""}`}
                            onClick={() => handleSelect(color)}
                        >
                            <span className={styles.swatch} style={{ background: hex }} />
                            {color}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function renderInput(field, value, onChange, className) {
    if (field === "color") {
        return <ColorSelect name={field} value={value} onChange={onChange} className={className} />
    }
    // dropdown fields
    if (FIELD_OPTIONS[field]) {
        return (
            <select
                className={className}
                name={field}
                value={value ?? ""}
                onChange={onChange}
            >
                <option value="">Seleccionar...</option>
                {FIELD_OPTIONS[field].map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                ))}
            </select>
        )
    }

    // stock counter
    if (field === "stock") {
        const numValue = parseInt(value) || 0
        return (
            <div className={styles.stockCounter}>
                <button
                    type="button"
                    className={styles.stockBtn}
                    onClick={() => onChange({ target: { name: field, value: String(Math.max(0, numValue - 1)) } })}
                >
                    −
                </button>
                <input
                    className={`${className} ${styles.stockInput}`}
                    type="number"
                    name={field}
                    value={numValue}
                    min="0"
                    onChange={onChange}
                />
                <button
                    type="button"
                    className={styles.stockBtn}
                    onClick={() => onChange({ target: { name: field, value: String(numValue + 1) } })}
                >
                    +
                </button>
            </div>
        )
    }

    // price as number
    if (field === "price") {
    return (
        <div className={styles.priceWrapper}>
            <span className={styles.currencySymbol}>C$</span>
            <input
                className={`${className} ${styles.priceInput}`}
                type="number"
                name={field}
                value={value ?? ""}
                min="0"
                step="0.01"
                onChange={onChange}
            />
        </div>
    )
}

    // description as textarea
    if (field === "description") {
        return (
            <textarea
                className={`${className} ${styles.textarea}`}
                name={field}
                value={value ?? ""}
                onChange={onChange}
                rows={3}
            />
        )
    }

    // default text input
    return (
        <input
            className={className}
            name={field}
            value={value ?? ""}
            onChange={onChange}
        />
    )
}


function ProductModal({ close, product, onSave, modal, handleProductDelete, handleProductCreated, handleProductUpdated}) {
    
    const [form, setForm] = useState({});
    const [affectedFields, setAffectedFields] = useState([])  
    const [savedFields, setSavedFields] = useState([])  
    const [savedProduct, setSavedProduct] = useState();
    const [triggerFields, setTriggerFields] = useState([])
    const [regeneratedFields, setRegeneratedFields] = useState([])    
    const [error, setError] = useState(null)
    const [updatedIa, setUpdatedIa] = useState([]);
    const [showPopUp, setShowPopUp] = useState(false) 
    const [highlightedRegenerated, setHighlightedRegenerated] = useState([]);  
    const secondaryFields = Object.keys(form).filter(
    key => !EXCLUDED_FIELDS.includes(key) && !PRIMARY_FIELDS.includes(key)
    );
    const [changesMade, setChangesMade] = useState(false);
    const [showMore, setShowMore] = useState(false);
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [deleteRequest, setDeleteRequest] = useState(false);
    const [showCloseConfirm, setShowCloseConfirm] = useState(false);
    const [imageURL, setImageURL] = useState("https://donaldthompson.com/wp-content/uploads/2024/10/placeholder-image-vertical.png");
    
    useEffect(() => {
        if (product) {
            setForm(product);
        }
    }, [product]);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm({
            ...form,
            [name]: value
        });
        setChangesMade(true);
        if (form.image_url){
            setImageURL(form.image_url)
        }
        // Si el usuario edita el campo que disparó el trigger, se quitan todos los highlights pendientes (trigger + regenerados)
        if (affectedFields.includes(name)) {
            setAffectedFields([]);
            setHighlightedRegenerated([]);
            setUpdatedIa([]);
        }

        // Si el usuario vuelve a tocar un campo ya marcado como guardado, se le quita esa marca
        if (savedFields.includes(name)) {
            setSavedFields(savedFields.filter(field => field !== name));
            setUpdatedIa([]);
            
        }
        if ((savedFields.includes(name) && triggerFields.includes(name)) || regeneratedFields.includes(name) ) {
            setSavedFields([]);
            setUpdatedIa([]);
            
        }
        // Si el usuario toca un campo actualizado con ia
        if(updatedIa.includes(name)){
            setUpdatedIa([]);
        }
    }
    
    function isFieldHighlighted(field) {
        return affectedFields.includes(field) || highlightedRegenerated.includes(field);
    }

    function isUpdatedIa(field){
        return updatedIa.includes(field);
    }

    
async function handleSave(productToSave = form) {
        console.log("product to save", productToSave);

        try {
            const changedFields = Object.keys(productToSave).filter(
                key =>
                    String(productToSave[key]).trim().toLowerCase() !==
                    String(product[key]).trim().toLowerCase()
            );

            const changedFieldsTrigger = changedFields.filter(
                field => triggerFields.includes(field)
            );

            if (
                changedFieldsTrigger.length !== 0 &&
                modal.type !== "new" &&
                productToSave.id !== undefined
            ) {
                setAffectedFields(changedFieldsTrigger);
                setHighlightedRegenerated(regeneratedFields);

                const allHighlighted = [
                    ...changedFieldsTrigger,
                    ...regeneratedFields
                ];

                if (allHighlighted.some(field => secondaryFields.includes(field))) {
                    setShowMore(true);
                }

                setShowPopUp(true);
                return;
            }

            setChangesMade(false);

            if (modal.type === "new" && !savedProduct) {
                // Primera vez: POST
                const created = await newProduct(productToSave);

                setSavedProduct(created);
                handleProductCreated(created);
            }

            else if (modal.type === "new" && savedProduct) {
                // Producto ya creado: PATCH
                const updated = await updateProductPartial(
                    savedProduct.id,
                    productToSave
                );

                handleProductUpdated(
                    updated ?? { ...productToSave, id: savedProduct.id }
                );
            }

            else if (modal.type === "edit") {
                // Edición de un producto existente: PATCH
                const updated = await updateProductPartial(
                    productToSave.id,
                    productToSave
                );

                handleProductUpdated(updated ?? productToSave);
            }

            setAffectedFields([]);
            setHighlightedRegenerated([]);
            setSavedFields(changedFields);

        } catch (error) {
            console.error(error);
        }
    }

    async function handleSaveAnyway(productToSave = form){
        try{
            const changedFields = Object.keys(productToSave).filter(key => String(productToSave[key]).trim().toLowerCase() !== String(product[key]).trim().toLowerCase());
            await updateProductPartial(product.id, productToSave); 
            setChangesMade(false);
            onSave(productToSave);
            setShowPopUp(false);
            setAffectedFields([]);
            setHighlightedRegenerated([]);
            setSavedFields(changedFields);
        }catch(error){
                console.error(error);
            }
        }
    

    useEffect(() => {
        async function loadBusinessSchema() {
            try {
                const business_schema = await businessSchema();

                console.log(business_schema);

                setTriggerFields(
                    JSON.parse(business_schema.trigger_fields)
                );

                setRegeneratedFields(
                    JSON.parse(business_schema.regenerated_fields)
                );

            } catch (err) {
                setError(err.message);
            }
        }

        loadBusinessSchema();

    }, []);
    /*
    useEffect(() => {
        fetch("http://localhost:8000/business/schema")
        .then(res => {
            if (!res.ok) throw new Error("Error al obtener información del negocio")
            return res.json()        
        }
        )

        .then(data => {
            setTriggerFields(JSON.parse(data['trigger_fields']))
            setRegeneratedFields(JSON.parse(data['regenerated_fields']))
            
        })
        .catch(err => {
            setError(err.message)
        })


    }, [])  
     */
    
    async function handleImageUpload(e) {
        const file = e.target.files[0]
        if (!file) return

        setUploading(true)
        try {
            const url = await uploadProductImage(file, product.id)
            setForm({ ...form, image_url: url })
            setChangesMade(true)
        } catch (error) {
            console.error("Error uploading image:", error)
        } finally {
            setUploading(false)
        }
    }
        
    console.log("PRODUCTO", product);
    console.log("PRODUCTO id", typeof product.id);
    return (
    <div className={styles.overlay}>
        <div className={styles.modal}>
            {deleteRequest && <div className={styles.popupOverlay}>
                <div className={styles.popup}>
                    <h3 className={styles.popupTitle}>Eliminar producto</h3>
                    <p className={styles.popupMessage}>
                        ¿Está seguro que quiere eliminar este producto?
                    </p>
                    <div className={styles.popupButtons}>
                        <button
                            className={styles.popupButtonSecondary}
                            onClick={() => setDeleteRequest(false)}
                        >
                            Cancelar
                        </button>
                        <button
                            
                            className={styles.popupButtonExit}
                            onClick={()=> {handleProductDelete(product.id); close(); console.log("ID enviado:", product.id);} }
                        >
                            Sí, eliminar.
                        </button>
                    </div>
                </div>
            </div>}
            {showPopUp && <PopUpModalF product={form} triggers={affectedFields} setForm={setForm} handleSave={() => handleSave()} close={() => setShowPopUp(false)} handleSaveAnywayF = {(productToSave) => handleSaveAnyway(productToSave)} regeneratedFields={regeneratedFields} highlightIA = {() => setUpdatedIa(regeneratedFields)}></PopUpModalF>}   
            {imageURL && (
                <div className={styles.imageContainer}>
                    <img
                        src={form.image_url ?? "https://donaldthompson.com/wp-content/uploads/2024/10/placeholder-image-vertical.png"}
                        alt={form.name || "Producto"}
                        className={styles.image}
                    />
                    <div
                        className={styles.imageOverlay}
                        onClick={() => fileInputRef.current.click()}
                    >
                        {uploading
                            ? <p className={styles.imageOverlayIcon}>Uploading...</p>
                            : <BsPencilSquare className={styles.imageOverlayIcon} />
                        }
                    </div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        accept="image/jpeg,image/png,image/webp"
                        style={{ display: 'none' }}
                    />
                </div>
            )}
            <div className={styles.rightPanel}>

            
                <div className={styles.header}>
                    <h2 className={styles.title}>
                        {modal.type === "new"
                            ? "Nuevo Producto"
                            : modal.type === "edit"
                                ? "Editar Producto"
                                : ""}
                    </h2>
                    <button 
                        className={styles.closeX} 
                        onClick={() => changesMade ? setShowCloseConfirm(true) : close()}
                    >
                        ✕
                    </button>
                </div>

                <div className={styles.content}>
                    
                        {PRIMARY_FIELDS.map(field => (
                            <div key={field} className={styles.formGroup}>
                                <label className={styles.label}>{field.replace(/_/g, " ")}</label>

                                {renderInput(
                                    field,
                                    form[field],
                                    handleChange,
                                    `${styles.input} 
                                    ${isUpdatedIa(field) ? styles.inputUpdatedIa : ""} 
                                    ${isFieldHighlighted(field) ? styles.inputHighlighted : ""} 
                                    ${(savedFields.includes(field) && !isUpdatedIa(field)) ? styles.inputSaved : ""}`
                                )}

                                {affectedFields.includes(field) && (
                                    <p className={styles.fieldWarning}>
                                        El cambio realizado no fue guardado dado que afecta a otros campos
                                    </p>
                                )}
                                {(savedFields.includes(field) && !isUpdatedIa(field)) && (
                                    <p className={styles.fieldSaved}>El cambio ha sido guardado</p>
                                )}
                                {isUpdatedIa(field) && (
                                    <p className={styles.fieldUpdatedIa}>¡El campo ha sido actualizado con IA exitosamente!</p>
                                )}
                            </div>
                        ))}
                        {showMore && secondaryFields.map(field => (
                            <div key={field} className={styles.formGroup}>
                                <label className={styles.label}>{field.replace(/_/g, " ")}</label>

                                {renderInput(
                                    field,
                                    form[field],
                                    handleChange,
                                    `${styles.input} 
                                    ${isUpdatedIa(field) ? styles.inputUpdatedIa : ""} 
                                    ${isFieldHighlighted(field) ? styles.inputHighlighted : ""} 
                                    ${(savedFields.includes(field) && !isUpdatedIa(field)) ? styles.inputSaved : ""}`
                                )}

                                {affectedFields.includes(field) && (
                                    <p className={styles.fieldWarning}>
                                        El cambio realizado no fue guardado dado que afecta a otros campos
                                    </p>
                                )}
                                {(savedFields.includes(field) && !isUpdatedIa(field)) && (
                                    <p className={styles.fieldSaved}>El cambio ha sido guardado</p>
                                )}
                                {isUpdatedIa(field) && (
                                    <p className={styles.fieldUpdatedIa}>¡El campo ha sido actualizado con IA exitosamente!</p>
                                )}
                            </div>
                        ))}
                        

                    <button
                        type="button"
                            className={styles.showMoreButton}
                            onClick={() => setShowMore(!showMore)}>
                            {showMore ? "Mostrar menos": "Mostrar más"}
                    </button>
                        
                    <div className={styles.buttonContainer}>
                        
                        <button
                            className={styles.deleteButton}
                            onClick={() => setDeleteRequest(true)}
                        >
                            Eliminar producto
                        </button>
                        <button
                            className={styles.closeButton}
                            onClick={() => changesMade ? setShowCloseConfirm(true) : close()}
                        >
                            Cancelar
                        </button>
                        
                        <button
                            className={`${styles.saveButton} ${changesMade ? styles.saveButtonActive : ""}`}
                            onClick={() => {handleSave(); console.log("AQUI", typeof form)}}>
                            Guardar cambios
                        </button>
                        


                    </div>
                    
                </div>
            </div>
        </div>
        {showCloseConfirm && (
            <div className={styles.popupOverlay}>
                <div className={styles.popup}>
                    <h3 className={styles.popupTitle}>Cambios sin guardar</h3>
                    <p className={styles.popupMessage}>
                        ¿Quieres salir sin guardar tus cambios?
                    </p>
                    <div className={styles.popupButtons}>
                        <button
                            className={styles.popupButtonSecondary}
                            onClick={() => setShowCloseConfirm(false)}
                        >
                            Cancelar
                        </button>
                        <button
                            className={styles.popupButtonExit}
                            onClick={close}
                        >
                            Salir de todas formas
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
);}

export default ProductModal;