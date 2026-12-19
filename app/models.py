from pydantic import BaseModel, field_validator
from typing import Optional

class Product(BaseModel):
    name: str
    category: str
    subcategory: str
    age_group: str
    gender: str
    fabric: str
    color: str
    style: str
    fit: str
    size:str
    usage: str
    description: str
    tags: str
    brand: Optional[str] = None
    price: float
    image_url: Optional[str] = None
    stock: Optional[int] = 0
    published_on: Optional[str] = "[]"

    @field_validator("category")
    def not_empty(cls,value):
        value = value.strip()
        if not value:
            raise ValueError("Field cannot be empty")
        return value
    

    """
    @field_validator("price")
    def price_positive(cls,value):
        if value <= 0:
            raise ValueError("Price must be greater than 0")
        return value
    """

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    age_group: Optional[str] = None
    gender: Optional[str] = None
    fabric: Optional[str] = None
    color: Optional[str] = None
    style: Optional[str] = None
    fit: Optional[str] = None
    usage: Optional[str] = None
    size: Optional[str] = None
    description: Optional[str] = None
    tags: Optional[str] = None
    brand: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    stock: Optional[int] = None
    published_on: Optional[str] = None
    

class RegeneratedModel(BaseModel):
    product: Product
    fields: list


class Business(BaseModel):
    business_name: Optional[str] = None
    business_type: Optional[str] = None
    payment_methods: Optional[str] = None
    shipping_info: Optional[str] = None
    return_policy: Optional[str] = None
    schedule: Optional[str] = None
    contact: Optional[str] = None
    welcome_message: Optional[str] = None
    trigger_fields: Optional[str] = None

