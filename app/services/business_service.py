
from app.database.business_repository import (
    get_business_info,
    get_business_schema,
    update_business_info,
    new_business
)

from app.core.exceptions import NotFoundError


def get_business(business_id: int):
    business = get_business_info(business_id)

    if business is None:
        raise NotFoundError("Business info not found")

    return business


def get_business_schema_s(business_id: int):
    business_schema = get_business_schema(business_id)

    if business_schema is None:
        raise NotFoundError("Business schema not found")

    return business_schema

def new_business_s(business):
    return new_business(business)

def update_business(business_id: int, field: str, value: str):
    business = get_business_info(business_id)

    if business is None:
        raise NotFoundError("Business info not found")

    update_business_info(business_id, field, value)

    return get_business_info(business_id)
