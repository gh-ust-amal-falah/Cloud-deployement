from fastapi import APIRouter, Depends, HTTPException, status
from datetime import datetime
from bson import ObjectId

from database import get_db
from schema import DeploymentCreateSchema, DeploymentResponseSchema
from router.auth import get_current_user

router = APIRouter(prefix="/deployments", tags=["Deployments"])


@router.post("/", response_model=dict, status_code=status.HTTP_201_CREATED)
def create_deployment(
    payload: DeploymentCreateSchema,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_db)
):
    deployment = {
        "serviceName": payload.serviceName,
        "version": payload.version,
        "environment": payload.environment,
        "description": payload.description or "",
        "requestedBy": current_user.get("username", "unknown"),
        "status": "PENDING",
        "createdAt": datetime.utcnow().isoformat(),
        "updatedAt": datetime.utcnow().isoformat(),
    }

    try:
        result = db.deployments.insert_one(deployment)
        return {
            "message": "Deployment created successfully",
            "id": str(result.inserted_id)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")


@router.get("/")
def list_deployments(current_user: dict = Depends(get_current_user), db=Depends(get_db)):
    # Admins can see all deployments, regular users see only their own
    if current_user.get("role") == "admin":
        deployments = list(db.deployments.find())
    else:
        deployments = list(db.deployments.find({"requestedBy": current_user.get("username")}))

    for d in deployments:
        d["id"] = str(d["_id"])
        del d["_id"]
    return deployments
