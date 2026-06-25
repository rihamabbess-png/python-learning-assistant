from fastapi import APIRouter
from pydantic import BaseModel
from services.rag import search_relevant_chunks
from services.mistral import ask_mistral
from database.models import SessionLocal, Quiz

router = APIRouter(prefix="/quiz", tags=["quiz"])

class QuizRequest(BaseModel):
    user_id: int
    topic: str
    level: str = "beginner"

class QuizSubmit(BaseModel):
    user_id: int
    topic: str
    score: float

@router.post("/generate")
def generate_quiz(data: QuizRequest):
    chunks = search_relevant_chunks(data.topic)
    context = "\n\n".join(chunks)

    prompt = f"""Generate a quiz about: {data.topic}
Level: {data.level}

Create exactly 3 questions in this JSON format:
{{
  "questions": [
    {{
      "question": "question text",
      "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "answer": "A",
      "explanation": "why this is correct"
    }}
  ]
}}

Base the quiz on this context:
{context}

Return ONLY the JSON, no extra text."""

    raw = ask_mistral(prompt, context, data.level)

    import json
    import re
    clean = re.sub(r"```json|```", "", raw).strip()

    try:
        quiz = json.loads(clean)
    except:
        quiz = {"error": "Could not parse quiz", "raw": raw}

    return quiz

@router.post("/submit")
def submit_quiz(data: QuizSubmit):
    db = SessionLocal()
    quiz = Quiz(user_id=data.user_id, topic=data.topic, score=data.score)
    db.add(quiz)
    db.commit()
    db.close()
    return {"message": "Score saved", "score": data.score}

@router.get("/history/{user_id}")
def quiz_history(user_id: int):
    db = SessionLocal()
    quizzes = db.query(Quiz).filter(Quiz.user_id == user_id).all()
    db.close()
    return [{"topic": q.topic, "score": q.score, "date": q.date} for q in quizzes]