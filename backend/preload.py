import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.rag import add_pdf_to_rag

UPLOADS_DIR = "uploads"

def preload_all():
    files = [f for f in os.listdir(UPLOADS_DIR) if f.endswith(".pdf")]
    if not files:
        print("❌ No PDFs found in uploads folder")
        return
    for filename in files:
        file_path = os.path.join(UPLOADS_DIR, filename)
        print(f"⏳ Indexing {filename}...")
        count = add_pdf_to_rag(file_path, filename)
        print(f"✅ {filename} — {count} chunks indexed")

if __name__ == "__main__":
    preload_all()