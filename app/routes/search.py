from fastapi import APIRouter
from pydantic import BaseModel
from app.services.search_service import search_product

router = APIRouter()


class SearchRequest(BaseModel):
    query: str


@router.post("/search")
async def search(request: SearchRequest):
    recomm = search_product(request.query)
    response = [product for _, product in recomm.iterrows()]
    return response