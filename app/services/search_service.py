from groq import Groq
from dotenv import load_dotenv
import os
import json
from app.services.nlp_service import extract_filters
from app.recommender.pipeline import search_by_text

load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

query = "pantalon"
def search_product(query):
    results = search_by_text(query, 10)

    return results

if __name__ == "__main__":
    search_product(query)

