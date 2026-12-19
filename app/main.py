from fastapi import FastAPI
from fastapi.responses import JSONResponse
from app.routes.products import router as products_router
from app.routes.recommendations import router as recommendation_router
from app.routes.whatsapp import router as whatsapp_router
from app.routes.search import router as search_router
from app.core.exceptions import NotFoundError
from fastapi.middleware.cors import CORSMiddleware
from app.routes.business import router as business_router
from fastapi.exceptions import RequestValidationError
from fastapi import Request
import traceback

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products_router)
app.include_router(recommendation_router)
app.include_router(whatsapp_router)
app.include_router(business_router)
app.include_router(search_router)

@app.exception_handler(NotFoundError)
def not_found_handler(request, exc):
    return JSONResponse(status_code=404,content={"error": str(exc)})




@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    print("\nERROR DE VALIDACIÓN:")
    traceback.print_exception(exc)

    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors()}
    )







