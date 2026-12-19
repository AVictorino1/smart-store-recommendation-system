
from app.database.product_repository import (
    get_all_products,
    get_one_product,
    delete_product_r,
    new_product_r,
    update_product_r,
    update_product_partial
)

from app.core.exceptions import NotFoundError


def get_products(business_id: int):
    return get_all_products(business_id)


def get_product_id(product_id: int, business_id: int):
    prod = get_one_product(product_id, business_id)

    if prod is None:
        raise NotFoundError("Product not found")

    return prod


def new_product(product, business_id: int):
    return new_product_r(product, business_id)


def delete_product(product_id: int, business_id: int):
    deleted = delete_product_r(product_id, business_id)

    if not deleted:
        raise NotFoundError("Product not found")

    return {"message": "Product deleted"}


def update_product(product_id: int, updated_product, business_id: int):
    prod = update_product_r(
        product_id,
        updated_product,
        business_id
    )

    if prod is None:
        raise NotFoundError("Product not found")

    return prod


def update_product_partial_s(
    product_id: int,
    updated_product,
    business_id: int
):
    prod = update_product_partial(
        product_id,
        updated_product,
        business_id
    )

    if prod is None:
        raise NotFoundError("Product not found")

    return prod
