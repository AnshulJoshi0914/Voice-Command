export interface ShoppingItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  price?: number;
  checked: boolean;
  addedAt: number;
}

export interface ParsedIntent {
  action: 'ADD' | 'REMOVE' | 'TOGGLE' | 'CLEAR' | 'SEARCH';
  searchQuery?: string;
  maxPrice?: number;
  items: { 
    name: string; 
    quantity: number; 
    unit: string; 
    category?: string; 
    price?: number;
  }[];
  response: string;
}

export interface SuggestionItem {
  name: string;
  category: string;
  unit: string;
  price: number;
  reason: string;
}

export interface SuggestionResponse {
  substitutes: SuggestionItem[];
  seasonal: SuggestionItem[];
  frequent: SuggestionItem[];
}

export type SupportedLanguage = { code: string; label: string; flag: string };

export const LANGUAGES: SupportedLanguage[] = [
  { code: 'en-US', label: 'English', flag: '🇺🇸' },
  { code: 'hi-IN', label: 'Hindi', flag: '🇮🇳' },
  { code: 'es-ES', label: 'Spanish', flag: '🇪🇸' },
  { code: 'fr-FR', label: 'French', flag: '🇫🇷' },
  { code: 'de-DE', label: 'German', flag: '🇩🇪' },
];

export const CATEGORIES = [
  'All',
  'Produce',
  'Dairy',
  'Bakery',
  'Meat & Seafood',
  'Frozen',
  'Pantry',
  'Beverages',
  'Snacks',
  'Household',
  'Personal Care'
];

export const CATEGORY_EMOJI: Record<string, string> = {
  'Produce': '🥬',
  'Dairy': '🥛',
  'Bakery': '🍞',
  'Meat & Seafood': '🥩',
  'Frozen': '❄️',
  'Pantry': '🥫',
  'Beverages': '🥤',
  'Snacks': '🍪',
  'Household': '🏠',
  'Personal Care': '🧴',
  'Other': '📦',
};

export const SPECIFIC_ITEM_ICONS: Record<string, string> = {
  // Fruits
  'apple': '🍎',
  'apples': '🍎',
  'red apple': '🍎',
  'green apple': '🍏',
  'banana': '🍌',
  'bananas': '🍌',
  'orange': '🍊',
  'oranges': '🍊',
  'tangerine': '🍊',
  'clementine': '🍊',
  'strawberry': '🍓',
  'strawberries': '🍓',
  'blueberry': '🫐',
  'blueberries': '🫐',
  'raspberry': '🫐',
  'raspberries': '🫐',
  'grapes': '🍇',
  'grape': '🍇',
  'watermelon': '🍉',
  'melon': '🍈',
  'cantaloupe': '🍈',
  'honeydew': '🍈',
  'mango': '🥭',
  'mangoes': '🥭',
  'pineapple': '🍍',
  'pineapples': '🍍',
  'lemon': '🍋',
  'lemons': '🍋',
  'lime': '🍋',
  'limes': '🍋',
  'avocado': '🥑',
  'avocados': '🥑',
  'peach': '🍑',
  'peaches': '🍑',
  'pear': '🍐',
  'pears': '🍐',
  'cherry': '🍒',
  'cherries': '🍒',
  'kiwi': '🥝',
  'kiwis': '🥝',
  'coconut': '🥥',
  'pomegranate': '🍇',

  // Vegetables
  'tomato': '🍅',
  'tomatoes': '🍅',
  'potato': '🥔',
  'potatoes': '🥔',
  'carrot': '🥕',
  'carrots': '🥕',
  'corn': '🌽',
  'sweet corn': '🌽',
  'broccoli': '🥦',
  'spinach': '🥬',
  'kale': '🥬',
  'lettuce': '🥬',
  'cabbage': '🥬',
  'cucumber': '🥒',
  'cucumbers': '🥒',
  'zucchini': '🥒',
  'bell pepper': '🫑',
  'pepper': '🫑',
  'peppers': '🫑',
  'garlic': '🧄',
  'onion': '🧅',
  'onions': '🧅',
  'mushroom': '🍄',
  'mushrooms': '🍄',
  'eggplant': '🍆',
  'chili': '🌶️',

  // Dairy & Refrigerated
  'milk': '🥛',
  'whole milk': '🥛',
  'oat milk': '🥛',
  'almond milk': '🥛',
  'soy milk': '🥛',
  'cheese': '🧀',
  'cheddar': '🧀',
  'mozzarella': '🧀',
  'parmesan': '🧀',
  'butter': '🧈',
  'egg': '🥚',
  'eggs': '🥚',
  'dozen eggs': '🥚',
  'yogurt': '🥣',
  'cream': '🥛',
  'sour cream': '🥣',

  // Bakery
  'bread': '🍞',
  'white bread': '🍞',
  'wheat bread': '🍞',
  'sourdough': '🍞',
  'toast': '🍞',
  'bagel': '🥯',
  'bagels': '🥯',
  'croissant': '🥐',
  'croissants': '🥐',
  'cookie': '🍪',
  'cookies': '🍪',
  'donut': '🍩',
  'cake': '🍰',
  'tortillas': '🫓',
  'pita': '🫓',
  'naan': '🫓',

  // Meat & Seafood
  'chicken': '🍗',
  'chicken breast': '🍗',
  'chicken thighs': '🍗',
  'beef': '🥩',
  'ground beef': '🥩',
  'steak': '🥩',
  'pork': '🥩',
  'bacon': '🥓',
  'sausage': '🌭',
  'fish': '🐟',
  'salmon': '🐟',
  'tuna': '🐟',
  'shrimp': '🦐',
  'turkey': '🍗',

  // Pantry
  'rice': '🍚',
  'pasta': '🍝',
  'spaghetti': '🍝',
  'noodles': '🍜',
  'oil': '🫒',
  'olive oil': '🫒',
  'honey': '🍯',
  'sugar': '🍬',
  'flour': '🌾',
  'salt': '🧂',
  'sauce': '🥫',
  'soup': '🍲',
  'cereal': '🥣',
  'oatmeal': '🥣',
  'beans': '🫘',
  'peanut butter': '🥜',
  'jam': '🍓',

  // Beverages
  'water': '💧',
  'coffee': '☕',
  'tea': '🫖',
  'juice': '🧃',
  'orange juice': '🍊',
  'apple juice': '🧃',
  'soda': '🥤',
  'coke': '🥤',
  'beer': '🍺',
  'wine': '🍷',

  // Snacks
  'popcorn': '🍿',
  'chips': '🥔',
  'potato chips': '🥔',
  'tortilla chips': '🌽',
  'chocolate': '🍫',
  'candy': '🍬',
  'peanuts': '🥜',
  'almonds': '🥜',
  'nuts': '🥜',
  'trail mix': '🥜',

  // Household & Personal
  'toilet paper': '🧻',
  'paper towels': '🧻',
  'soap': '🧼',
  'hand soap': '🧼',
  'shampoo': '🧴',
  'lotion': '🧴',
  'toothpaste': '🪥',
  'toothbrush': '🪥',
  'sponge': '🧽',
  'trash bags': '🗑️',
  'batteries': '🔋'
};

export function getItemIcon(name: string, category?: string): string {
  if (!name) return CATEGORY_EMOJI[category || 'Other'] || '📦';
  
  const lower = name.toLowerCase().trim();
  
  // Direct match
  if (SPECIFIC_ITEM_ICONS[lower]) {
    return SPECIFIC_ITEM_ICONS[lower];
  }

  // Partial match
  for (const [key, icon] of Object.entries(SPECIFIC_ITEM_ICONS)) {
    if (lower.includes(key) || key.includes(lower)) {
      return icon;
    }
  }

  return CATEGORY_EMOJI[category || 'Other'] || '📦';
}
