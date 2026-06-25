from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database.models import SessionLocal, User, Conversation

router = APIRouter(prefix="/auth", tags=["auth"])

class RegisterData(BaseModel):
    name: str
    email: str
    password: str
    level: str = "beginner"

class LoginData(BaseModel):
    email: str
    password: str

@router.post("/register")
def register(data: RegisterData):
    db = SessionLocal()
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        db.close()
        raise HTTPException(status_code=400, detail="Email already exists")
    user = User(name=data.name, email=data.email, password=data.password, level=data.level)
    db.add(user)
    db.commit()
    db.refresh(user)
    db.close()
    return {"message": "User created", "user_id": user.id, "name": user.name, "level": user.level}

@router.post("/login")
def login(data: LoginData):
    db = SessionLocal()
    user = db.query(User).filter(User.email == data.email, User.password == data.password).first()
    db.close()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"message": "Login successful", "user_id": user.id, "name": user.name, "level": user.level}

@router.get("/history/{user_id}")
def get_history(user_id: int):
    db = SessionLocal()
    convs = db.query(Conversation).filter(Conversation.user_id == user_id).order_by(Conversation.date.desc()).limit(20).all()
    db.close()
    return [{"question": c.question, "answer": c.answer, "date": str(c.date)} for c in convs]

@router.put("/level/{user_id}")
def update_level(user_id: int, level: str):
    db = SessionLocal()
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        db.close()
        raise HTTPException(status_code=404, detail="User not found")
    user.level = level
    db.commit()
    db.close()
    return {"message": "Level updated", "level": level}