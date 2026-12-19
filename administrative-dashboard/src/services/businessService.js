import { apiFetch } from "./api";


export function businessSchema() {
    return apiFetch(`/business/schema`);
}

export function newBusiness(business){
    return apiFetch("/business/me", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(business)
        });
}


export function businessState() {
    return apiFetch(`/business/me`);
}
