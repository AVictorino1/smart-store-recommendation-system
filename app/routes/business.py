from fastapi import APIRouter, Depends
import app.services.business_service
from app.core.auth import get_current_business_id
from app.core.auth import get_current_business, get_current_user
from app.models import Business

router = APIRouter()

@router.get("/business/schema")
async def business_schema(business_id: int = Depends(get_current_business_id)):
    return app.services.business_service.get_business_schema_s(business_id)


@router.post("/business/me")
def new_business(
    business: Business,
    user: dict = Depends(get_current_user)
):
    business_data = business.model_dump()
    business_data["owner_id"] = user["id"]

    new = app.services.business_service.new_business_s(business_data)

    return new



@router.get("/business/me")
async def business_state(business_id: int = Depends(get_current_business)):
    if business_id == None:
        return {
                    "has_business": False,
                    "business": None
                }

    return {
                "has_business": True,
                "business": {
                    "id": business_id
                }
            }