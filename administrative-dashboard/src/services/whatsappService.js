import { apiFetch } from "./api";


export function getConvHistory(phone_number) {
    return apiFetch(
        `/whatsapp/conversation_history?phone_number=${encodeURIComponent(phone_number)}&limit=100`,
        {
            method: "GET"
        }
    );
}