import { ShoppingItem } from './types';

const STORAGE_KEY = 'shopping_cart_items';
const HISTORY_KEY = 'shopping_cart_history';

function normalizeItemName(name: string): string {
  let s = name.toLowerCase().trim();
  if (s.endsWith('ies')) {
    s = s.slice(0, -3) + 'y'; // blueberries -> blueberry
  } else if (s.endsWith('oes')) {
    s = s.slice(0, -2); // tomatoes -> tomato, potatoes -> potato
  } else if (s.endsWith('s') && !s.endsWith('ss')) {
    s = s.slice(0, -1); // apples -> apple, bananas -> banana, eggs -> egg
  }
  return s;
}

function isSameItem(name1: string, name2: string): boolean {
  if (!name1 || !name2) return false;
  const n1 = normalizeItemName(name1);
  const n2 = normalizeItemName(name2);
  return n1 === n2 || n1.includes(n2) || n2.includes(n1);
}

export function getItems(): ShoppingItem[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error reading localStorage items:', e);
    return [];
  }
}

export function saveItems(items: ShoppingItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Error saving to localStorage:', e);
  }
}

/**
 * Adds new items or increments quantity if item already exists in list
 */
export function addItems(newItems: Omit<ShoppingItem, 'id' | 'checked' | 'addedAt'>[]): ShoppingItem[] {
  const items = getItems();
  let updated = [...items];

  for (const newItem of newItems) {
    const existingIndex = updated.findIndex(existing => 
      isSameItem(existing.name, newItem.name)
    );

    if (existingIndex !== -1) {
      // Item already in list -> Increment quantity!
      const existing = updated[existingIndex];
      const addedQty = newItem.quantity || 1;
      const combinedQty = Math.round((existing.quantity + addedQty) * 10) / 10;

      updated[existingIndex] = {
        ...existing,
        quantity: combinedQty,
        checked: false // Uncheck if re-added
      };
    } else {
      // New item -> Add to list
      updated.push({
        ...newItem,
        id: crypto.randomUUID ? crypto.randomUUID() : `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        checked: false,
        addedAt: Date.now()
      });
    }
  }

  saveItems(updated);
  return updated;
}

export function removeItem(id: string): ShoppingItem[] {
  const items = getItems();
  const updated = items.filter(item => item.id !== id);
  saveItems(updated);
  return updated;
}

export function toggleItem(id: string): ShoppingItem[] {
  const items = getItems();
  const updated = items.map(item =>
    item.id === id ? { ...item, checked: !item.checked } : item
  );
  saveItems(updated);
  return updated;
}

export function updateQuantity(id: string, delta: number): ShoppingItem[] {
  const items = getItems();
  let updated = items.map(item => {
    if (item.id === id) {
      const newQty = Math.max(0, Math.round((item.quantity + delta) * 10) / 10);
      return { ...item, quantity: newQty };
    }
    return item;
  });
  
  // If quantity reaches 0, remove item
  updated = updated.filter(item => item.quantity > 0);
  saveItems(updated);
  return updated;
}

export function clearItems(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
}

export function getHistory(): string[] {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

export function addToHistory(names: string[]): void {
  try {
    const history = new Set(getHistory());
    names.forEach(name => {
      if (name && name.trim()) history.add(name.trim());
    });
    localStorage.setItem(HISTORY_KEY, JSON.stringify(Array.from(history)));
  } catch (e) {}
}
