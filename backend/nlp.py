import re
from typing import Optional
from google import genai
import json

NUMBER_WORDS = {
    'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
    'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
    'eleven': 11, 'twelve': 12, 'a dozen': 12, 'dozen': 12,
    'half dozen': 6, 'couple of': 2, 'couple': 2, 'a few': 3, 'few': 3
}

UNIT_WORDS = [
  "bottles?", "lbs?", "gallons?", "boxes?", "pieces?", "cans?", "bags?", 
  "pints?", "quarts?", "oz", "liters?", "litres?", "grams?", "gms?", "kg", "dozen",
  "cartons?", "bunches?", "heads?", "packs?", "packets?", "loaf|loaves", "tins?", "pouch(?:es)?"
]
UNITS_REGEX = "|".join(UNIT_WORDS)

def normalize_numbers(text: str) -> str:
    for word, num in sorted(NUMBER_WORDS.items(), key=lambda x: len(x[0]), reverse=True):
        pattern = rf'\b{word}\b'
        text = re.sub(pattern, str(num), text, flags=re.IGNORECASE)
    return text

def clean_item_name(name: str) -> str:
    name = name.strip()
    # Strip conversational suffixes like "to the list", "on my cart", "please"
    name = re.sub(
        r'\s+(?:to|on|in|into|for|off|from)\s+(?:the\s+|my\s+|our\s+)?(?:shopping\s+)?(?:list|cart|basket|bag)$', 
        '', 
        name, 
        flags=re.IGNORECASE
    )
    name = re.sub(r'\s+(?:please|for me|as well|too|also|right now)$', '', name, flags=re.IGNORECASE)
    # Strip leading articles
    name = re.sub(r'^(?:some|any|the)\s+', '', name, flags=re.IGNORECASE)
    if name.lower().startswith('of '):
        name = name[3:].strip()
    return name.strip()

def parse_single_item(raw_str: str) -> dict:
    raw_str = raw_str.strip()
    raw_str = normalize_numbers(raw_str)
    raw_str = clean_item_name(raw_str)

    # 1. Match "2 kg of apples" or "2 bottles milk" or "2 apples"
    match = re.match(rf'^(\d+(?:\.\d+)?)\s*(?:({UNITS_REGEX})\s+(?:of\s+)?)?(.+)$', raw_str, re.IGNORECASE)
    if match:
        qty = float(match.group(1))
        unit = match.group(2) if match.group(2) else "piece"
        item_name = clean_item_name(match.group(3))
        return {"name": item_name, "quantity": qty, "unit": unit}
    
    # 2. Match "a bottle of milk", "a pack of biscuits"
    a_unit_match = re.match(rf'^(?:a|an)\s+({UNITS_REGEX})\s+(?:of\s+)?(.+)$', raw_str, re.IGNORECASE)
    if a_unit_match:
        unit = a_unit_match.group(1).strip()
        item_name = clean_item_name(a_unit_match.group(2))
        return {"name": item_name, "quantity": 1.0, "unit": unit}

    # 3. Match "a/an apple"
    a_match = re.match(r'^(?:a|an)\s+(.+)$', raw_str, re.IGNORECASE)
    if a_match:
        item_name = clean_item_name(a_match.group(1))
        return {"name": item_name, "quantity": 1.0, "unit": "piece"}

    return {"name": clean_item_name(raw_str), "quantity": 1.0, "unit": "piece"}

def split_items(clause: str) -> list[dict]:
    clause = normalize_numbers(clause)
    # Strip list suffix before splitting
    clause = re.sub(
        r'\s+(?:to|on|in|into|for|off|from)\s+(?:the\s+|my\s+|our\s+)?(?:shopping\s+)?(?:list|cart|basket|bag)$', 
        '', 
        clause, 
        flags=re.IGNORECASE
    )
    
    # Split by comma, 'and', 'also', 'plus', '&', 'with'
    parts = re.split(r'\s*,\s*(?:and\s+)?|\s+and\s+|\s+also\s+|\s+plus\s+|\s+with\s+|\s*&\s*', clause, flags=re.IGNORECASE)
    items = []
    for p in parts:
        p = p.strip()
        if p.lower().startswith('and '):
            p = p[4:].strip()
        if p.lower().startswith('& '):
            p = p[2:].strip()
        p = clean_item_name(p)
        if p and p.lower() not in ["on the list", "to the list", "please", "and", "in the cart", "to cart", "list", "cart"]:
            parsed = parse_single_item(p)
            if parsed["name"]:
                items.append(parsed)
    return items

def parse_with_regex(text: str) -> Optional[dict]:
    """Tier 1: Fast regex parser for simple and compound commands."""
    text = text.lower().strip()
    text = re.sub(r'[.!?]+$', '', text).strip()
    
    # CLEAR command
    clear_pattern = re.compile(r'^(?:clear|empty|reset)\s+(?:the\s+)?(?:shopping\s+)?(?:list|cart|everything)$', re.IGNORECASE)
    if clear_pattern.match(text):
        return {"action": "CLEAR", "items": [], "response": "Cleared your shopping list."}

    # SEARCH command
    search_price_pattern = re.compile(r'^(?:find|search(?:\s+for)?|look\s+for|show\s+me)\s+(.+?)\s+(?:under|below|less\s+than)\s+(?:₹|rs\.?|inr|\$)?\s*(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees|inr)?$', re.IGNORECASE)
    match = search_price_pattern.match(text)
    if match:
        query = clean_item_name(match.group(1))
        max_price = float(match.group(2))
        return {
            "action": "SEARCH",
            "searchQuery": query,
            "maxPrice": max_price,
            "items": [],
            "response": f"Searching for {query} under ₹{int(max_price) if max_price.is_integer() else max_price}."
        }

    search_pattern = re.compile(r'^(?:find|search(?:\s+for)?|look\s+for|show\s+me)\s+(.+)$', re.IGNORECASE)
    match = search_pattern.match(text)
    if match:
        query = clean_item_name(match.group(1))
        return {
            "action": "SEARCH",
            "searchQuery": query,
            "items": [],
            "response": f"Searching for {query}."
        }
        
    # REMOVE command
    remove_pattern = re.compile(r'^(?:remove|delete|take off|drop|cross out)\s+(.+?)(?:\s+(?:from|off)\s+(?:the\s+)?(?:list|cart))?$', re.IGNORECASE)
    match = remove_pattern.match(text)
    if match:
        raw_items = match.group(1).strip()
        parsed_items = split_items(raw_items)
        names = ", ".join(i["name"] for i in parsed_items)
        return {"action": "REMOVE", "items": parsed_items, "response": f"Removed {names}."}
        
    # TOGGLE / CHECK command
    toggle_pattern = re.compile(r'^(?:check|mark|done|tick)\s+(.+?)(?:\s+done|\s+off)?$|^(?:got|bought|picked up)\s+(?:the\s+)?(.+)$', re.IGNORECASE)
    match = toggle_pattern.match(text)
    if match:
        raw_items = (match.group(1) or match.group(2)).strip()
        parsed_items = split_items(raw_items)
        names = ", ".join(i["name"] for i in parsed_items)
        return {"action": "TOGGLE", "items": parsed_items, "response": f"Updated {names}."}

    # ADD command
    add_pattern = re.compile(r'^(?:add|buy|get|i need|i want|put|grab|we need|purchase|remember to buy)\s+(.+)$', re.IGNORECASE)
    match = add_pattern.match(text)
    if match:
        raw_items = match.group(1).strip()
        parsed_items = split_items(raw_items)
        if parsed_items:
            names = ", ".join(
                f"{int(i['quantity']) if i['quantity'].is_integer() else i['quantity']} {i['unit']} {i['name']}" 
                if i['unit'] != 'piece' 
                else f"{int(i['quantity']) if i['quantity'].is_integer() else i['quantity']} {i['name']}" 
                for i in parsed_items
            )
            return {"action": "ADD", "items": parsed_items, "response": f"Added {names} to your list."}
            
    return None

async def parse_with_gemini(text: str, api_key: str) -> dict:
    """Tier 2: Gemini Flash for complex/conversational commands."""
    client = genai.Client(api_key=api_key)
    prompt = f"""
    Parse the following voice command for a shopping list app into structured JSON.
    Extract the clean item name without conversational filler (e.g., strip 'to the list', 'in my cart', 'please').
    The response must be EXACTLY a valid JSON object with NO markdown formatting, NO backticks.
    Schema:
    {{
        "action": "ADD" | "REMOVE" | "TOGGLE" | "CLEAR" | "SEARCH",
        "searchQuery": "optional string if action is SEARCH",
        "maxPrice": optional float if action is SEARCH and user mentioned price,
        "items": [
            {{
                "name": "clean item name",
                "quantity": 1.0,
                "unit": "piece" // e.g. bottle, kg, pack, piece, dozen, litre
            }}
        ],
        "response": "A suitable conversational response acknowledging the action"
    }}
    
    Command: "{text}"
    """
    response = client.models.generate_content(
        model='gemini-2.0-flash',
        contents=prompt,
        config=genai.types.GenerateContentConfig(
            response_mime_type="application/json",
        )
    )
    try:
        return json.loads(response.text)
    except json.JSONDecodeError:
        text_content = response.text.strip()
        if text_content.startswith("```json"):
            text_content = text_content[7:]
        if text_content.endswith("```"):
            text_content = text_content[:-3]
        return json.loads(text_content.strip())

async def parse_command(text: str, api_key: str = None) -> dict:
    """Try regex first, fall back to Gemini."""
    result = parse_with_regex(text)
    if result:
        return result
        
    if api_key:
        try:
            return await parse_with_gemini(text, api_key)
        except Exception as e:
            print(f"Gemini parsing failed: {e}")
            pass
            
    parsed_items = split_items(text.strip())
    if not parsed_items:
        parsed_items = [parse_single_item(text.strip())]
        
    names = ", ".join(i["name"] for i in parsed_items)
    return {
        "action": "ADD", 
        "items": parsed_items, 
        "response": f"Added {names} to your list."
    }
