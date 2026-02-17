from pydantic import BaseModel
from typing import Optional

# Deployment Schemas

class DeploymentCreateSchema(BaseModel):
    serviceName: str
    version: str
    environment: str
    description: Optional[str] = None

class DeploymentResponseSchema(BaseModel):
    id: str
    serviceName: str
    version: str
    environment: str
    requestedBy: str
    status: str
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None

#Approval Schemas

class ApprovalCreateSchema(BaseModel):
    decision: str  # APPROVED | REJECTED
    approvedBy: Optional[str] = None
    comment: Optional[str] = None

class ApprovalResponseSchema(BaseModel):
    deploymentId: str
    approvedBy: str
    decision: str
    comment: Optional[str] = None
    decisionAt: Optional[str] = None

#  User Schemas

class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    role: Optional[str] = "user"
    
class Token(BaseModel):
    access_token: str
    token_type: str

