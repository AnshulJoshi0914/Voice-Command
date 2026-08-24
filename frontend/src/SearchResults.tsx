import React, { useState, useEffect } from 'react';
import { getItemIcon, CATEGORIES } from './types';
import * as api from './api';
import { Search, X, Plus, Check } from 'lucide-react';

interface SearchResultsProps {
  isOpen: boolean;
  initialQuery?: string;
  initialMaxPrice?: number;
  onClose: () => void;
  onAddItem: (item: { name: string; category: string; unit: string; price: number }) => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  isOpen,
  initialQuery = '',
  initialMaxPrice,
  onClose,
  onAddItem
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(initialMaxPrice);
  const [category, setCategory] = useState<string>('All');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
    }
    if (initialMaxPrice !== undefined) {
      setMaxPrice(initialMaxPrice);
    }
  }, [initialQuery, initialMaxPrice]);

  useEffect(() => {
    if (!isOpen) return;

    const fetchResults = async () => {
      setLoading(true);
      try {
        const data = await api.searchCatalog(query, maxPrice, category);
        setResults(data);
      } catch (err) {
        console.error('Search failed:', err);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(fetchResults, 200);
    return () => clearTimeout(debounce);
  }, [query, maxPrice, category, isOpen]);

  const handleAdd = (item: any) => {
    setAddedIds(prev => new Set(prev).add(item.name));
    onAddItem({
      name: item.name,
      category: item.category || 'Other',
      unit: item.unit || 'piece',
      price: item.price || 0
    });
    setTimeout(() => {
      setAddedIds(prev => {
        const next = new Set(prev);
        next.delete(item.name);
        return next;
      });
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end sm:justify-center sm:p-4 animate-fade-in">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full mx-auto max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
        
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-100 p-2 rounded-xl text-emerald-700">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Product Search & Filter</h3>
              <p className="text-[11px] text-slate-400">Search grocery items with price limits</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="p-3.5 bg-slate-50 border-b border-slate-100 space-y-2.5">
          {/* Query input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search items (e.g. apples, mango, milk)..."
              className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-2 text-xs">
            <div className="flex-1 relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] text-slate-700 font-medium outline-none cursor-pointer"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1">
              {[undefined, 50, 100, 200].map((p) => (
                <button
                  key={p ?? 'all'}
                  onClick={() => setMaxPrice(p)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition-all cursor-pointer ${
                    maxPrice === p 
                      ? 'bg-emerald-600 text-white shadow-2xs' 
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {p ? `< ₹${p}` : 'Any ₹'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2 max-h-96">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400 animate-pulse">
              Searching grocery catalog...
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center">
              <div className="text-3xl mb-2">🔍</div>
              <p className="text-xs font-semibold text-slate-700">No matching items found</p>
              <p className="text-[11px] text-slate-400 mt-1">Try adjusting your search query or price filter</p>
            </div>
          ) : (
            results.map((item) => {
              const icon = getItemIcon(item.name, item.category);
              const isAdded = addedIds.has(item.name);

              return (
                <div
                  key={item.name}
                  className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 rounded-2xl transition-all"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl shrink-0 filter drop-shadow-xs">{icon}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-slate-900 truncate">
                          {item.name}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-md">
                          ₹{item.price}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <span>{item.category}</span>
                        <span>•</span>
                        <span>{item.unit}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleAdd(item)}
                    disabled={isAdded}
                    className={`shrink-0 ml-2 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all active:scale-95 cursor-pointer ${
                      isAdded
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>{results.length} items found</span>
          <button
            onClick={onClose}
            className="text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
