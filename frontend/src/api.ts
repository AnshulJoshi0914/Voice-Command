import { ParsedIntent, SuggestionResponse } from './types';

const ENV_API_URL = import.meta.env.VITE_API_URL;
const API_BASE_URLS = [
  ...(ENV_API_URL ? [ENV_API_URL.replace(/\/$/, '') + '/api', ENV_API_URL] : []),
  '/api', 
  'http://127.0.0.1:8000/api', 
  'http://localhost:8000/api'
];

const NUMBER_WORDS: Record<string, number> = {
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
  'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'eleven': 11, 'twelve': 12, 'dozen': 12, 'a dozen': 12, 'half dozen': 6,
  'couple': 2, 'few': 3
};

const UNIT_WORDS = [
  "bottles?", "lbs?", "gallons?", "boxes?", "pieces?", "cans?", "bags?", 
  "pints?", "quarts?", "oz", "liters?", "litres?", "grams?", "gms?", "kg", "dozen",
  "cartons?", "bunches?", "heads?", "packs?", "packets?", "loaf|loaves", "tins?", "pouch(?:es)?"
];
const UNITS_REGEX = new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*(?:(${UNIT_WORDS.join('|')})\\s+(?:of\\s+)?)?(.+)$`, 'i');

function normalizeNumbers(text: string): string {
  let res = text;
  for (const [word, num] of Object.entries(NUMBER_WORDS)) {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    res = res.replace(regex, num.toString());
  }
  return res;
}

function cleanItemName(name: string): string {
  let s = name.trim();
  // Strip conversational suffixes
  s = s.replace(/\s+(?:to|on|in|into|for|off|from)\s+(?:the\s+|my\s+|our\s+)?(?:shopping\s+)?(?:list|cart|basket|bag)$/gi, '');
  s = s.replace(/\s+(?:please|for me|as well|too|also|right now)$/gi, '');
  // Strip leading articles
  s = s.replace(/^(?:some|any|the)\s+/gi, '');
  if (s.toLowerCase().startsWith('of ')) s = s.slice(3).trim();
  return s.trim();
}

function parseSingleItem(rawStr: string) {
  const norm = cleanItemName(normalizeNumbers(rawStr.trim()));
  const match = norm.match(UNITS_REGEX);
  if (match) {
    let name = cleanItemName(match[3]);
    return {
      name,
      quantity: parseFloat(match[1]),
      unit: match[2] || 'piece'
    };
  }

  const aUnitMatch = norm.match(new RegExp(`^(?:a|an)\\s+(${UNIT_WORDS.join('|')})\\s+(?:of\\s+)?(.+)$`, 'i'));
  if (aUnitMatch) {
    return {
      name: cleanItemName(aUnitMatch[2]),
      quantity: 1,
      unit: aUnitMatch[1]
    };
  }

  const aMatch = norm.match(/^(?:a|an)\s+(.+)$/i);
  if (aMatch) {
    return {
      name: cleanItemName(aMatch[1]),
      quantity: 1,
      unit: 'piece'
    };
  }

  return {
    name: cleanItemName(norm),
    quantity: 1,
    unit: 'piece'
  };
}

function splitItems(clause: string) {
  let norm = normalizeNumbers(clause);
  norm = norm.replace(/\s+(?:to|on|in|into|for|off|from)\s+(?:the\s+|my\s+|our\s+)?(?:shopping\s+)?(?:list|cart|basket|bag)$/gi, '');

  const parts = norm.split(/\s*,\s*(?:and\s+)?|\s+and\s+|\s+also\s+|\s+plus\s+|\s+with\s+|\s*&\s*/i);
  const items: any[] = [];
  for (let p of parts) {
    p = p.trim();
    if (p.toLowerCase().startsWith('and ')) p = p.slice(4).trim();
    if (p.toLowerCase().startsWith('& ')) p = p.slice(2).trim();
    p = cleanItemName(p);
    if (p && !['on the list', 'to the list', 'please', 'and', 'in the cart', 'list', 'cart'].includes(p.toLowerCase())) {
      const parsed = parseSingleItem(p);
      if (parsed.name) items.push(parsed);
    }
  }
  return items;
}

async function fetchWithFallback(endpoint: string, options?: RequestInit): Promise<Response> {
  let lastError: any = null;
  for (const base of API_BASE_URLS) {
    try {
      const url = `${base}${endpoint}`;
      const res = await fetch(url, options);
      if (res.ok) return res;
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error(`Network error calling ${endpoint}`);
}

export async function parseVoice(text: string, lang: string): Promise<ParsedIntent> {
  try {
    const res = await fetchWithFallback('/parse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang })
    });
    return await res.json();
  } catch (error) {
    console.error('API parse error, using client parser fallback:', error);
    return clientSideFallbackParse(text);
  }
}

export async function searchCatalog(
  query: string, 
  maxPrice?: number, 
  category?: string
): Promise<any[]> {
  try {
    const params = new URLSearchParams();
    params.set('q', query);
    if (maxPrice !== undefined && maxPrice !== null) {
      params.set('max_price', maxPrice.toString());
    }
    if (category && category !== 'All') {
      params.set('category', category);
    }
    const res = await fetchWithFallback(`/search?${params.toString()}`);
    return await res.json();
  } catch (error) {
    console.error('API search error:', error);
    return [];
  }
}

export async function getSuggestions(
  currentItems: string[], 
  historyItems: string[] = []
): Promise<SuggestionResponse> {
  try {
    const itemsParam = encodeURIComponent(currentItems.join(','));
    const histParam = encodeURIComponent(historyItems.join(','));
    const res = await fetchWithFallback(`/suggest?items=${itemsParam}&history=${histParam}`);
    return await res.json();
  } catch (error) {
    console.error('API suggestions error:', error);
    return { substitutes: [], seasonal: [], frequent: [] };
  }
}

/**
 * Robust Client-side fallback parsing
 */
function clientSideFallbackParse(text: string): ParsedIntent {
  const clean = text.toLowerCase().trim().replace(/[.!?]+$/, '');
  
  if (/^(clear|empty|reset)\s+(?:the\s+)?(?:shopping\s+)?(?:list|cart|everything)$/i.test(clean)) {
    return { action: 'CLEAR', items: [], response: 'Cleared your shopping list.' };
  }

  // Search intent
  const searchPriceMatch = clean.match(/^(?:find|search(?:\s+for)?|look\s+for|show\s+me)\s+(.+?)\s+(?:under|below|less\s+than)\s+(?:₹|rs\.?|inr|\$)?\s*(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees|inr)?$/i);
  if (searchPriceMatch) {
    const q = cleanItemName(searchPriceMatch[1]);
    const p = parseFloat(searchPriceMatch[2]);
    return {
      action: 'SEARCH',
      searchQuery: q,
      maxPrice: p,
      items: [],
      response: `Searching for ${q} under ₹${p}.`
    };
  }

  const searchMatch = clean.match(/^(?:find|search(?:\s+for)?|look\s+for|show\s+me)\s+(.+)$/i);
  if (searchMatch) {
    const q = cleanItemName(searchMatch[1]);
    return {
      action: 'SEARCH',
      searchQuery: q,
      items: [],
      response: `Searching for ${q}.`
    };
  }
  
  const removeMatch = clean.match(/^(?:remove|delete|take off|drop)\s+(.+)$/i);
  if (removeMatch) {
    const parsed = splitItems(removeMatch[1]);
    const names = parsed.map(i => i.name).join(', ');
    return {
      action: 'REMOVE',
      items: parsed,
      response: `Removed ${names}.`
    };
  }

  const toggleMatch = clean.match(/^(?:check|mark|done|tick)\s+(.+)$/i);
  if (toggleMatch) {
    const parsed = splitItems(toggleMatch[1]);
    const names = parsed.map(i => i.name).join(', ');
    return {
      action: 'TOGGLE',
      items: parsed,
      response: `Updated ${names}.`
    };
  }

  const addMatch = clean.match(/^(?:add|buy|get|i need|i want|put|grab|we need|purchase)?\s*(.+)$/i);
  if (addMatch) {
    const parsed = splitItems(addMatch[1]);
    const names = parsed.map(i => `${i.quantity} ${i.unit !== 'piece' ? i.unit + ' ' : ''}${i.name}`).join(', ');
    return {
      action: 'ADD',
      items: parsed,
      response: `Added ${names} to your list.`
    };
  }

  const parsed = splitItems(clean);
  return {
    action: 'ADD',
    items: parsed,
    response: `Added ${parsed.map(i => i.name).join(', ')} to your list.`
  };
}
