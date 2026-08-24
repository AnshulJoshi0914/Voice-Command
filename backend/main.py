import os
from typing import Optional
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from nlp import parse_command
from catalog import search, get_category, get_suggestions

load_dotenv()

app = FastAPI(title="Voice Shopping Assistant API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ParseRequest(BaseModel):
    text: str
    lang: str = "en"

@app.post("/api/parse")
async def parse_voice(body: ParseRequest):
    api_key = os.getenv("GEMINI_API_KEY")
    result = await parse_command(body.text, api_key)
    
    if "items" in result:
        for item in result["items"]:
            if not item.get("category") or item["category"] == "Other":
                item["category"] = get_category(item["name"])
            
    return result

@app.get("/api/search")
async def search_catalog(
    q: str, 
    max_price: Optional[float] = None,
    category: Optional[str] = None
):
    return search(query=q, max_price=max_price, category=category)

@app.get("/api/suggest")
async def get_suggestions_route(
    items: str = Query("", description="Comma separated list of items currently in cart"),
    history: str = Query("", description="Comma separated list of past bought items")
):
    current_items = [item.strip() for item in items.split(",") if item.strip()]
    history_items = [hist.strip() for hist in history.split(",") if hist.strip()]
    return get_suggestions(current_items=current_items, history_items=history_items)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
