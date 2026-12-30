import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.core.config import settings
from app.core.limiter import limiter
from app.routes import auth, dashboard, sales, crm, stock, employees, branches, export, member_auth, webhooks


@asynccontextmanager
async def lifespan(app: FastAPI):
    from app.core.init_db import init_db
    init_db()
    yield


app = FastAPI(
    title="Brookie Brew API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
    openapi_url="/openapi.json" if settings.DEBUG else None,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in _origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["dashboard"])
app.include_router(sales.router, prefix="/api/sales", tags=["sales"])
app.include_router(crm.router, prefix="/api/crm", tags=["crm"])
app.include_router(stock.router, prefix="/api/stock", tags=["stock"])
app.include_router(employees.router, prefix="/api/employees", tags=["employees"])
app.include_router(branches.router, prefix="/api/branches", tags=["branches"])
app.include_router(export.router,      prefix="/api/export",    tags=["export"])
app.include_router(member_auth.router, prefix="/api/members",   tags=["members"])
app.include_router(webhooks.router,    prefix="/api/webhooks",  tags=["webhooks"])


@app.get("/")
def root():
    return {"message": "Brookie Brew API is running"}
