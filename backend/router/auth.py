from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from passlib.context import CryptContext
from jose import jwt, JWTError
from bson import ObjectId

from database import get_db
from schema import UserCreate, Token

router = APIRouter(prefix="/auth", tags=["auth"])

#  CONFIG

SECRET_KEY = "3c2231b370941142c84615d12072aebc70e96ae57216242e19e8d61d534b3017"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")


#  HELPERS

def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(password: str, hashed: str) -> bool:
    return pwd_context.verify(password, hashed)


def create_access_token(subject: str, user_id: str, role: str, expires_delta: timedelta):
    payload = {
        "sub": subject,
        "id": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + expires_delta
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


#  ROUTES 

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(payload: UserCreate, db=Depends(get_db)):
    if db.users.find_one({"username": payload.username}):
        raise HTTPException(status_code=400, detail="Username already exists")
    if db.users.find_one({"email": payload.email}):
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = hash_password(payload.password)
    doc = {
        "username": payload.username,
        "email": payload.email,
        "hashed_password": hashed,
        "role": payload.role or "user",
        "createdAt": datetime.utcnow().isoformat(),
    }

    result = db.users.insert_one(doc)
    return {"message": "User created", "id": str(result.inserted_id)}


@router.post("/token", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db=Depends(get_db)):
    user = db.users.find_one({"username": form_data.username})

    if not user or not verify_password(form_data.password, user.get("hashed_password", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )

    token = create_access_token(
        subject=user["username"],
        user_id=str(user["_id"]),
        role=user.get("role", "user"),
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    return {"access_token": token, "token_type": "bearer"}


def get_current_user(token: str = Depends(oauth2_scheme), db=Depends(get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: Optional[str] = payload.get("id")

        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")

        user = db.users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")

        return user

    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
