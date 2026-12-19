
from fastapi import APIRouter, Depends

from app.models import Product, ProductUpdate, RegeneratedModel
import app.services.product_service
import app.services.business_service
import app.services.regenerate_service

from app.core.auth import get_current_business_id
from app.core.exceptions import NotFoundError

import json
import traceback


router = APIRouter()


@router.get("/")
async def root():
    return {"message": "Hello World"}


@router.get("/products")
async def get_products(
    business_id: int = Depends(get_current_business_id)
):
    print(business_id)
    return app.services.product_service.get_products(business_id)


@router.get("/products/{product_id}")
async def get_products_id(
    product_id: int,
    business_id: int = Depends(get_current_business_id)
):
    return app.services.product_service.get_product_id(
        product_id,
        business_id
    )


@router.post("/products")
async def new_product(
    product: Product,
    business_id: int = Depends(get_current_business_id)
):
    try:
        return app.services.product_service.new_product(
            product,
            business_id
        )
    except Exception:
        traceback.print_exc()
        raise


@router.delete("/products/{product_id}")
async def delete_product(
    product_id: int,
    business_id: int = Depends(get_current_business_id)
):
    try:
        return app.services.product_service.delete_product(
            product_id,
            business_id
        )
    except Exception:
        traceback.print_exc()
        raise


@router.put("/products/{product_id}")
async def update_product(
    product_id: int,
    updated_product: ProductUpdate,
    business_id: int = Depends(get_current_business_id)
):
    return app.services.product_service.update_product(
        product_id,
        updated_product,
        business_id
    )


@router.patch("/products/{product_id}")
async def update_product(
    product_id: int,
    updated_product: ProductUpdate,
    business_id: int = Depends(get_current_business_id)
):
    try:
        return app.services.product_service.update_product_partial_s(
            product_id,
            updated_product,
            business_id
        )
    except Exception:
        traceback.print_exc()
        raise


@router.post("/regenerate")
async def regenerate_product(
    data: RegeneratedModel,
    business_id: int = Depends(get_current_business_id)
):
    business = app.services.business_service.get_business(business_id)

    trigger_fields = json.loads(business["trigger_fields"])
    regenerated_fields = json.loads(business["regenerated_fields"])

    response = data.product.model_dump()

    for field in data.fields:
        if field not in trigger_fields:
            return {"message": "Campo no es trigger field"}

        values = response[field]

        response = app.services.regenerate_service.regenerate_product(
            response,
            field,
            values,
            regenerated_fields
        )

    return response
