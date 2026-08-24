import json
import os
from datetime import datetime
from typing import Optional
from thefuzz import fuzz

CATALOG_FILE = os.path.join(os.path.dirname(__file__), "grocery_catalog.json")

def load_catalog() -> list[dict]:
    if not os.path.exists(CATALOG_FILE):
        return []
    with open(CATALOG_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)

catalog = load_catalog()

def search(query: str, max_price: Optional[float] = None, category: Optional[str] = None) -> list[dict]:
    results = []
    query = query.lower().strip()
    
    for item in catalog:
        # Category filter
        if category and category.lower() != "all":
            if item.get("category", "").lower() != category.lower():
                continue

        # Price filter
        if max_price is not None and item.get("price", 0) > max_price:
            continue

        # Check name
        score = fuzz.partial_ratio(query, item["name"].lower())
        
        # Check aliases
        for alias in item.get("aliases", []):
            alias_score = fuzz.partial_ratio(query, alias.lower())
            if alias_score > score:
                score = alias_score
        
        if score >= 65 or query in item["name"].lower():
            results.append({"item": item, "score": score})
            
    results.sort(key=lambda x: x["score"], reverse=True)
    return [r["item"] for r in results]

def get_item_by_name(name: str) -> Optional[dict]:
    results = search(name)
    return results[0] if results else None

def get_category(item_name: str) -> str:
    results = search(item_name)
    if results:
        return results[0].get("category", "Uncategorized")
    return "Other"

def get_substitutes(item_name: str) -> list[dict]:
    item = get_item_by_name(item_name)
    if not item:
        return []
    
    subs = []
    for sub_name in item.get("substitutes", []):
        sub_item = get_item_by_name(sub_name)
        if sub_item:
            subs.append(sub_item)
        else:
            subs.append({
                "name": sub_name, 
                "category": item.get("category", "Other"), 
                "unit": item.get("unit", "piece"),
                "price": item.get("price", 2.99)
            })
    return subs

def get_seasonal() -> list[dict]:
    current_month = datetime.now().month
    seasonal_items = []
    for item in catalog:
        season = item.get("season")
        if season and current_month in season:
            seasonal_items.append(item)
    return seasonal_items

def get_suggestions(current_items: list[str], history_items: list[str] = None) -> dict:
    if history_items is None:
        history_items = []

    current_lower = [c.lower() for c in current_items]
    
    # 1. Substitutes for items currently in cart
    substitutes = []
    seen_subs = set()
    for item_name in current_items:
        subs = get_substitutes(item_name)
        for sub in subs:
            if sub["name"].lower() not in current_lower and sub["name"] not in seen_subs:
                seen_subs.add(sub["name"])
                substitutes.append({
                    **sub,
                    "reason": f"Alternative for {item_name}"
                })

    # 2. Seasonal items for current month
    seasonal = []
    for item in get_seasonal():
        if item["name"].lower() not in current_lower:
            seasonal.append({
                **item,
                "reason": "Fresh & in season now"
            })

    # 3. Frequently bought from history (not in current list)
    frequent = []
    seen_freq = set()
    for hist in history_items:
        if hist.lower() not in current_lower and hist not in seen_freq:
            seen_freq.add(hist)
            matched = get_item_by_name(hist)
            if matched:
                frequent.append({
                    **matched,
                    "reason": "From your shopping history"
                })

    return {
        "substitutes": substitutes[:6],
        "seasonal": seasonal[:6],
        "frequent": frequent[:6]
    }
