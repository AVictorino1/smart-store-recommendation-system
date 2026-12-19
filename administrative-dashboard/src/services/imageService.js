import { supabase } from './supabaseClient'

export async function uploadProductImage(file, productId) {
    const fileExtension = file.name.split('.').pop()
    const fileName = `product-${productId}-${Date.now()}.${fileExtension}`

    const { data, error } = await supabase.storage
        .from('product-images')
        .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false
        })

    if (error) throw new Error(error.message)

    const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName)

    return urlData.publicUrl
}