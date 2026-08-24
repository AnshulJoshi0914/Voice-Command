import React, { useState } from 'react';
import { ShoppingItem as ItemType, CATEGORY_EMOJI, CATEGORIES } from './types';
import { ShoppingItem } from './ShoppingItem';
import { Trash2, CheckCircle2 } from 'lucide-react';

interface ShoppingListProps {
  items: ItemType[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onClear: () => void;
}

export const ShoppingList: React.FC<ShoppingListProps> = ({ 
  items, 
  onToggle, 
  onDelete, 
  onUpdateQty,
  onClear 
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center px-4 bg-white rounded-3xl border border-dashed border-slate-200 shadow-2xs">
        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-3xl mb-3 shadow-inner">
          🛒
        </div>
        <h3 className="text-base font-bold text-slate-800 mb-1">Your cart is empty</h3>
        <p className="text-xs text-slate-500 max-w-xs">
          Tap the microphone or say <strong className="text-emerald-700">"Add 2 apples and milk"</strong> to get started!
        </p>
      </div>
    );
  }

  // Filter items by category
  const filteredItems = selectedCategory === 'All' 
    ? items 
    : items.filter(item => item.category === selectedCategory);

  // Group items by category
  const grouped = filteredItems.reduce((acc, item) => {
    const cat = item.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {} as Record<string, ItemType[]>);

  const completedCount = items.filter(i => i.checked).length;

  return (
    <div className="space-y-4 pb-28">
      {/* Category Filter Tab Strip */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => {
          const count = cat === 'All' 
            ? items.length 
            : items.filter(i => i.category === cat).length;
          
          if (count === 0 && cat !== 'All') return null;

          const emoji = CATEGORY_EMOJI[cat] || '';

          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {emoji && <span className="text-xs">{emoji}</span>}
              <span>{cat}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedCategory === cat ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Action Header */}
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700">
            {filteredItems.length} item{filteredItems.length !== 1 && 's'}
          </span>
          {completedCount > 0 && (
            <span className="text-[11px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              {completedCount} completed
            </span>
          )}
        </div>

        <button 
          onClick={onClear}
          className="text-xs text-rose-500 hover:text-rose-700 flex items-center gap-1 py-1 px-2.5 rounded-lg hover:bg-rose-50 font-medium transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear All</span>
        </button>
      </div>

      {/* Grouped Category Sections */}
      {Object.entries(grouped).map(([category, catItems]) => (
        <div key={category} className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <span>{CATEGORY_EMOJI[category] || CATEGORY_EMOJI['Other']}</span>
              <span>{category}</span>
            </h3>
            <span className="text-[10px] text-slate-400 font-semibold">
              {catItems.length}
            </span>
          </div>

          <div className="space-y-2">
            {catItems.map(item => (
              <ShoppingItem 
                key={item.id} 
                item={item} 
                onToggle={onToggle} 
                onDelete={onDelete} 
                onUpdateQty={onUpdateQty}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
