from fastapi import APIRouter, HTTPException, Depends, status
from datetime import datetime
from bson import ObjectId

from database import get_db
from schema import ApprovalCreateSchema
from router.auth import get_current_user

router = APIRouter(prefix="/deployments", tags=["Approvals"])


@router.post("/{deployment_id}/decision")
def approve_or_reject_deployment(
    deployment_id: str, 
    payload: ApprovalCreateSchema,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_db)
):
    # Only admins can approve/reject
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only admins can approve deployments")
    
    try:
        obj_id = ObjectId(deployment_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid deployment id")

    deployment = db.deployments.find_one({"_id": obj_id})
    if not deployment:
        raise HTTPException(status_code=404, detail="Deployment not found")

    decision = payload.decision.upper()
    if decision not in ["APPROVED", "REJECTED"]:
        raise HTTPException(status_code=400, detail="Decision must be APPROVED or REJECTED")

    try:
        # Check if approval already exists for this deployment
        existing_approval = db.approvals.find_one({"deploymentId": obj_id})
        
        approval_doc = {
            "deploymentId": obj_id,
            "approvedBy": payload.approvedBy or current_user.get("username", "system"),
            "decision": decision,
            "comment": payload.comment or "",
            "decisionAt": datetime.utcnow().isoformat(),
        }

        if existing_approval:
            # Update existing approval
            db.approvals.update_one(
                {"_id": existing_approval["_id"]},
                {"$set": approval_doc}
            )
        else:
            # Create new approval
            db.approvals.insert_one(approval_doc)

        db.deployments.update_one(
            {"_id": obj_id},
            {"$set": {
                "status": decision.lower(),
                "reviewedBy": payload.approvedBy or current_user.get("username", "system"),
                "updatedAt": datetime.utcnow().isoformat()
            }},
        )

        return {"message": f"Deployment {decision.lower()} successfully"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
