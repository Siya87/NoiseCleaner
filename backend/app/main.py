import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.api import health, upload, processing
from app.utils.logger import logger
from app.services.job_service import job_service

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: log settings
    logger.info("Initializing NoiseCleaner Backend API...")
    logger.info(f"CORS origins: {settings.CORS_ORIGINS}")
    logger.info(f"Max file size: {settings.MAX_FILE_SIZE_MB} MB")
    
    # Start periodic background cleanup task
    async def cleanup_loop():
        while True:
            await asyncio.sleep(1800)  # every 30 minutes
            try:
                job_service.cleanup_old_jobs()
            except Exception as e:
                logger.error(f"Error in background cleanup loop: {e}")

    cleanup_task = asyncio.create_task(cleanup_loop())
    yield
    # Shutdown
    cleanup_task.cancel()
    logger.info("NoiseCleaner Backend API shut down cleanly.")

app = FastAPI(
    title="NoiseCleaner API",
    description="Production-Ready MP4 Background Noise Reduction API",
    version="1.0.0",
    lifespan=lifespan
)


# CORS configuration
raw_origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
has_wildcard = "*" in raw_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=raw_origins if raw_origins else ["*"],
    allow_credentials=not has_wildcard,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_origin_regex=r"https://.*\.vercel\.app|https://.*\.onrender\.com"

)


# Exception handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception on {request.url}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Something went wrong while processing your request. Please try again."}
    )

# Include API Routers
app.include_router(health.router, prefix="/api", tags=["Health"])
app.include_router(upload.router, prefix="/api/videos", tags=["Upload"])
app.include_router(processing.router, prefix="/api/videos", tags=["Processing"])

@app.get("/")
async def root():
    return {
        "app": "NoiseCleaner API",
        "status": "running",
        "docs": "/docs",
        "health": "/api/health"
    }

