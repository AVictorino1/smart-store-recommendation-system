import { apiFetch } from "./api";


export function getProduct(id) {
    const response = apiFetch(`/products/${id}`)
    console.log(response)
    return (response);
}

export function updateProductPartial(id, product) {
    return apiFetch(`/products/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(product)
    });
}



export function deleteProduct(id) {
    return apiFetch(`/products/${id}`, {
        method: "DELETE"
    });
}


export function newProduct(product) {
    return apiFetch("/products", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(product)
    });
}


export function getProducts() {
    
    const response = apiFetch("/products")
    console.log(response)
    return response;
}


