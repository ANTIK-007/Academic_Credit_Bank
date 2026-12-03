import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware

from .database import DB_NAME, USE_MOCK, documents, init_indexes, ping
from .routers import admin, auth, institution, student
from .seed import seed

logging.basicConfig(level=logging.INFO, format="%(levelname)s:     %(name)s - %(message)s")
logger = logging.getLogger("acb")


@asynccontextmanager
async def lifespan(_: FastAPI):
    if not ping():
        raise RuntimeError("Cannot reach MongoDB. Start MongoDB or fix MONGO_URI (backend/.env locally, Environment tab on Render)")
    logger.info("Connected to MongoDB database '%s'%s", DB_NAME, " (in-memory mock)" if USE_MOCK else "")
    init_indexes()
    seed()
    yield


app = FastAPI(title="Academic Credit Bank System API", version="1.0.0", lifespan=lifespan)

# Comma-separated list of allowed frontend origins, e.g. "https://acb.vercel.app,http://localhost:5173".
# A trailing slash would never match the browser's Origin header, so it is stripped.
origins = [o.strip().rstrip("/") for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
# Optional regex for Vercel preview deployments, e.g. "https://acb-.*\.vercel\.app".
origin_regex = os.getenv("CORS_ORIGIN_REGEX", "").strip() or None
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_origin_regex=origin_regex,
                   allow_methods=["*"], allow_headers=["*"])


@app.get("/api/health")
def health():
    return {"status": "ok", "database": DB_NAME, "mongo_connected": ping(), "mock_db": USE_MOCK}


@app.get("/uploads/{name}", include_in_schema=False)
def get_upload(name: str):
    """Serves a supporting document stored in MongoDB (Render's disk is wiped on every deploy)."""
    doc = documents.find_one({"name": name})
    if not doc:
        raise HTTPException(404, "Document not found")
    return Response(content=bytes(doc["data"]), media_type=doc["content_type"],
                    headers={"Cache-Control": "private, max-age=86400"})


for r in (auth.router, student.router, institution.router, admin.router):
    app.include_router(r, prefix="/api")
