from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import chat, upload, auth, quiz
from database.models import init_db          # ← ajouter

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()                                     # ← ajouter

app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(upload.router)
app.include_router(quiz.router)

@app.get("/")
def root():
    return {"message": "Python Learning Assistant API is running"}