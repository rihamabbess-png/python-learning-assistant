from fastapi import APIRouter
from pydantic import BaseModel
from services.rag import search_relevant_chunks
from services.mistral import ask_mistral
from database.models import SessionLocal, Conversation, User

router = APIRouter(prefix="/chat", tags=["chat"])

class ChatMessage(BaseModel):
    user_id: int
    question: str

@router.post("/")
def chat(data: ChatMessage):
    db = SessionLocal()

    # Get user level
    user = db.query(User).filter(User.id == data.user_id).first()
    level = user.level if user else "beginner"

    # Search relevant chunks
    chunks = search_relevant_chunks(data.question)
    context = "\n\n".join(chunks)

    # Ask Mistral
    answer = ask_mistral(data.question, context, level)

    # Save conversation
    conv = Conversation(
        user_id=data.user_id,
        question=data.question,
        answer=answer
    )
    db.add(conv)
    db.commit()
    db.close()

    return {"answer": answer, "level": level}