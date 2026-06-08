from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from notes_app.api.notes_routes import router as notes_router
from notes_app.config import get_settings

app = FastAPI(title="Notes API", version="0.1.0")

settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(notes_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
