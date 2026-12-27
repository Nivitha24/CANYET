from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.mentor import router as mentor_router
from app.routes.pdf import router as pdf_router

app = FastAPI(
    title="CANYET API",
    description="Connected Digital Library and AI Knowledge Platform",
    version="0.2.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(mentor_router)
app.include_router(pdf_router)

@app.get("/")
def root():
    return {
        "project": "CANYET",
        "status": "running",
        "version": "0.2.0"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}
