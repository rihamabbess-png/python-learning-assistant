import chromadb
from chromadb.utils import embedding_functions
from services.pdf_parser import extract_text_from_pdf, chunk_text

client = chromadb.PersistentClient(path="./chroma_db")

embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name="all-MiniLM-L6-v2"
)

collection = client.get_or_create_collection(
    name="python_docs",
    embedding_function=embedding_fn
)

def add_pdf_to_rag(file_path: str, filename: str):
    text = extract_text_from_pdf(file_path)
    chunks = chunk_text(text)

    for i, chunk in enumerate(chunks):
        collection.add(
            documents=[chunk],
            ids=[f"{filename}_chunk_{i}"]
        )

    return len(chunks)

def search_relevant_chunks(query: str, n_results: int = 3) -> list:
    results = collection.query(
        query_texts=[query],
        n_results=n_results
    )
    return results["documents"][0]