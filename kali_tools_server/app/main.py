from fastapi import FastAPI
from app.routes import command, health, tools
from app.database import init_db
from app.logger import logger
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Kali Linux Tools API Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # or restrict to your frontend: ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],  # important: allows OPTIONS, GET, POST, DELETE, etc.
    allow_headers=["*"],
)

# Include routers
app.include_router(command.router)
app.include_router(health.router)
app.include_router(tools.router)



@app.on_event("startup")
async def startup_event():
    """Initialize the database on startup."""
    init_db()
    logger.info("FastAPI application started")