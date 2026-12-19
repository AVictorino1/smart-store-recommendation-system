// NewProductButton.jsx
import { FiPlus } from "react-icons/fi";
import styles from "./NewProductButton.module.css";
import ProductModal from "../ProductModal/ProductModal";
import { useState, useEffect, useRef } from "react"

const productNew= {
        
         name: '',
          category: '',
           subcategory: '',
            age_group: '',
            gender: "",
            fabric: "",
            color: "",
            style:"",
            fit: "",
            usage:  "",
            description:"",
            tags:"[]",
            brand: "",
            price: 0,
            image_url:"https://donaldthompson.com/wp-content/uploads/2024/10/placeholder-image-vertical.png",
            stock: 0,
            published_on:"[]",
            size: ""
            }

            
function NewProductButton({handleProductCreated,handleProductUpdated}) {

    const [showModal, setShowModal] = useState(false);



    console.log("PRODUCTO NUEVO", productNew)
    return (
        <>
            {showModal && (
                    <ProductModal
                        handleProductCreated={handleProductCreated}
                        handleProductUpdated={handleProductUpdated}
                        close={() => setShowModal(false)}
                        product={productNew}
                        modal={{ type: "new" }}
                    />
                )}

            <button className={styles.newButton} onClick={() => {setShowModal(true); console.log("NUEVO")}}>
            
                <FiPlus className={styles.icon} />
                <span>Nuevo Producto</span>
            </button>
            
        </>
        
    );
}

export default NewProductButton;