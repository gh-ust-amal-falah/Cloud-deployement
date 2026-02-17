from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from router import deployments, approvals, auth

app = FastAPI(
    title="Product Deployment Approval Tracker",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(deployments.router)
app.include_router(approvals.router)

@app.get("/")
def home():
    return {"message": "Deployment Approval Tracker API is running"}
