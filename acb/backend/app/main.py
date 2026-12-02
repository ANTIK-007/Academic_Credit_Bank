import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .database import init_indexes, ping, DB_NAME, USE_MOCK
from .utils import UPLOAD_DIR
from .seed import seed
from .routers import auth, student, institution, admin

logger = logging.getLogger(__name__)
app = FastAPI(title="Academic Credit Bank System API", version="1.0.0")
origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


@app.on_event("startup")
def startup():
    if not ping():
        raise RuntimeError("Cannot reach MongoDB. Start MongoDB or fix MONGO_URI in backend/.env")
    logger.info("Connected successfully to MongoDB database '%s'", DB_NAME)
    init_indexes()
    seed()


@app.get("/api/health")
def health():
    return {"status": "ok", "database": DB_NAME, "mongo_connected": ping(), "mock_db": USE_MOCK}


for r in (auth.router, student.router, institution.router, admin.router):
    app.include_router(r, prefix="/api")
