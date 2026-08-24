import React from 'react';
import { ShoppingItem as ItemType, getItemIcon } from './types';
import { Trash2, Check, Plus, Minus } from 'lucide-react';

interface ShoppingItemProps {
  item: ItemType;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateQty: (id: string, delta: number) => void;
}

export const ShoppingItem: React.FC<ShoppingItemProps> = ({ 
  item, 
  onToggle, 
  onDelete, 
  onUpdateQty 
}) => {
  const icon = getItemIcon(item.name, item.category);
  
  return (
    <div 
      className={`
        flex items-center gap-3 p-3 bg-white rounded-2xl shadow-xs border transition-all duration-200 hover:shadow-sm
        ${item.checked ? 'border-slate-200 bg-slate-50/60 opacity-60' : 'border-slate-200/80'}
      `}
    >
      {/* Checkbox */}
      <button 
        onClick={() => onToggle(item.id)}
        aria-label={item.checked ? 'Mark uncompleted' : 'Mark completed'}
        className={`
          w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-90
          ${item.checked 
            ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs' 
            : 'border-slate-300 hover:border-emerald-500'
          }
        `}
      >
        {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
      </button>

      {/* Item info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xl shrink-0 filter drop-shadow-xs">{icon}</span>
          <span className={`font-semibold text-xs truncate ${item.checked ? 'line-through text-slate-400' : 'text-slate-900'}`}>
            {item.name}
          </span>
        </div>
        <div className="text-[10px] text-slate-400 mt-0.5 ml-7 flex items-center gap-1.5">
          <span className="text-slate-500 font-medium">{item.category}</span>
          <span>•</span>
          <span>{item.unit}</span>
          {item.price && (
            <>
              <span>•</span>
              <span className="text-emerald-600 font-semibold">₹{item.price}</span>
            </>
          )}
        </div>
      </div>

      {/* Quantity Stepper */}
      <div className="flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200/80 shrink-0">
        <button
          onClick={() => onUpdateQty(item.id, -1)}
          aria-label="Decrease quantity"
          className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white rounded-lg transition-colors cursor-pointer"
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="text-xs font-bold text-slate-800 px-1.5 min-w-5 text-center">
          {item.quantity}
        </span>
        <button
          onClick={() => onUpdateQty(item.id, 1)}
          aria-label="Increase quantity"
          className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>

      {/* Delete button */}
      <button 
        onClick={() => onDelete(item.id)}
        aria-label="Delete item"
        className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors shrink-0 cursor-pointer"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
};
