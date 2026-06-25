from fastapi import APIRouter, UploadFile, File
from services.pdf_parser import extract_text_from_pdf, chunk_text
from services.rag import add_pdf_to_rag
from database.models import SessionLocal, Document
import shutil
import os

router = APIRouter(prefix="/upload", tags=["upload"])

UPLOAD_DIR = "uploads"

@router.post("/")
def upload_pdf(file: UploadFile = File(...)):
    # Save file
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Add to RAG
    chunks_count = add_pdf_to_rag(file_path, file.filename)

    # Save to DB
    db = SessionLocal()
    doc = Document(filename=file.filename)
    db.add(doc)
    db.commit()
    db.close()

    return {
        "message": "File uploaded and added to RAG",
        "filename": file.filename,
        "chunks_indexed": chunks_count
    }