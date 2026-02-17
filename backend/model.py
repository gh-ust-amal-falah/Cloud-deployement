# DeploymentRequest
# This is the main entity.
# Purpose
# Represents a request to deploy a service to production.
# Key fields
# _id – Unique identifier
# serviceName – Name of the service/app
# version – Build/version being deployed
# environment – e.g., production, staging
# requestedBy – User who raised the request
# description – Optional deployment notes
# status – PENDING | APPROVED | REJECTED
# createdAt – Request creation timestamp
# updatedAt – Last update timestamp



#  Approval
# Tracks approval action by DevOps lead.
# Purpose
# Stores approval or rejection details.
# Key fields
# _id
# deploymentId – Reference to DeploymentRequest
# approvedBy – DevOps lead username / id
# decision – APPROVED | REJECTED
# comment – Reason or notes
# decisionAt – Timestamp of approval/rejection



# User
# Only needed if you want authentication & roles.
# Key fields
"""
Domain models (lightweight dataclasses for internal use only).
Keep Pydantic request/response schemas in `schema.py`.
"""

from dataclasses import dataclass
from typing import Optional
from datetime import datetime


@dataclass
class Deployment:
    serviceName: str
    version: str
    environment: str
    requestedBy: str
    description: Optional[str] = None
    status: str = "PENDING"
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None
    id: Optional[str] = None


@dataclass
class Approval:
    deploymentId: str
    approvedBy: str
    decision: str
    comment: Optional[str] = None
    decisionAt: Optional[str] = None
    id: Optional[str] = None


@dataclass
class User:
    username: str
    email: str
    role: str = "user"
    createdAt: Optional[str] = None
    id: Optional[str] = None
