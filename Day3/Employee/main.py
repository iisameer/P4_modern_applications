from fastapi import FastAPI

from routes.employee_routes import router
from config.logger_config import logger


app = FastAPI(
    title="Employee Management API",
    description="Simple CRUD API using FastAPI and Layered Architecture",
    version="1.0"
)


# Register Employee Router
app.include_router(router)


@app.get("/")
def home():

    logger.info("Home API accessed")

    return {
        "message": "Welcome to Employee Management API"
    }


@app.on_event("startup")
def startup_event():

    logger.info("Employee Management Application Started")


@app.on_event("shutdown")
def shutdown_event():

    logger.info("Employee Management Application Stopped")