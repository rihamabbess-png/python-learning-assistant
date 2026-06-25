import requests
import os
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("MISTRAL_API_KEY")
API_URL = "https://api.mistral.ai/v1/chat/completions"

def ask_mistral(question: str, context: str, level: str) -> str:
    system_prompt = f"""You are a Python tutor assistant.
The user level is: {level}.
Answer ONLY based on the context provided.
If beginner: use simple words, short sentences, always give a code example.
If intermediate: explain concepts clearly with examples.
If advanced: be concise and technical.

Context from documents:
{context}"""

    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }

    body = {
        "model": "mistral-small-latest",
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": question}
        ],
        "max_tokens": 1000
    }

    response = requests.post(API_URL, json=body, headers=headers)
    data = response.json()
    return data["choices"][0]["message"]["content"]