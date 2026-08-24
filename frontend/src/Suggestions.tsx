import React, { useState } from 'react';
import { SuggestionItem, SuggestionResponse, getItemIcon } from './types';
import { Sparkles, Plus, Leaf, RefreshCw, History } from 'lucide-react';

interface SuggestionsProps {
  suggestions: SuggestionResponse;
  onAddItem: (item: SuggestionItem) => void;
}

export const Suggestions: React.FC<SuggestionsProps> = ({ suggestions, onAddItem }) => {
  const [activeTab, setActiveTab] = useState<'seasonal' | 'substitutes' | 'frequent'>('seasonal');
  const [addedNames, setAddedNames] = useState<Set<string>>(new Set());

  const handleAdd = (item: SuggestionItem) => {
    setAddedNames(prev => new Set(prev).add(item.name));
    onAddItem(item);
    setTimeout(() => {
      setAddedNames(prev => {
        const next = new Set(prev);
        next.delete(item.name);
        return next;
      });
    }, 2000);
  };

  const hasSubstitutes = suggestions.substitutes && suggestions.substitutes.length > 0;
  const hasSeasonal = suggestions.seasonal && suggestions.seasonal.length > 0;
  const hasFrequent = suggestions.frequent && suggestions.frequent.length > 0;

  if (!hasSubstitutes && !hasSeasonal && !hasFrequent) {
    return null;
  }

  // Choose appropriate items list
  let currentList: SuggestionItem[] = [];
  if (activeTab === 'substitutes') currentList = suggestions.substitutes || [];
  else if (activeTab === 'frequent') currentList = suggestions.frequent || [];
  else currentList = suggestions.seasonal || [];

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 mb-5">
      {/* Header & Tabs */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Smart Suggestions</span>
        </div>

        {/* Tab Buttons */}
        <div className="flex bg-slate-100 p-0.5 rounded-lg text-[11px] font-medium text-slate-600">
          {hasSeasonal && (
            <button
              onClick={() => setActiveTab('seasonal')}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer ${
                activeTab === 'seasonal' 
                  ? 'bg-white text-emerald-700 font-semibold shadow-xs' 
                  : 'hover:text-slate-900'
              }`}
            >
              <Leaf className="w-3 h-3 text-emerald-600" />
              <span>In Season</span>
            </button>
          )}

          {hasSubstitutes && (
            <button
              onClick={() => setActiveTab('substitutes')}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer ${
                activeTab === 'substitutes' 
                  ? 'bg-white text-blue-700 font-semibold shadow-xs' 
                  : 'hover:text-slate-900'
              }`}
            >
              <RefreshCw className="w-3 h-3 text-blue-600" />
              <span>Substitutes</span>
            </button>
          )}

          {hasFrequent && (
            <button
              onClick={() => setActiveTab('frequent')}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer ${
                activeTab === 'frequent' 
                  ? 'bg-white text-purple-700 font-semibold shadow-xs' 
                  : 'hover:text-slate-900'
              }`}
            >
              <History className="w-3 h-3 text-purple-600" />
              <span>Frequent</span>
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Carousel */}
      <div className="flex gap-2.5 overflow-x-auto pb-1 pt-1 no-scrollbar scroll-smooth">
        {currentList.map((item) => {
          const icon = getItemIcon(item.name, item.category);
          const isAdded = addedNames.has(item.name);

          return (
            <div
              key={item.name}
              className="shrink-0 w-36 bg-slate-50 border border-slate-200/80 rounded-2xl p-2.5 flex flex-col justify-between hover:shadow-xs transition-all hover:border-slate-300"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-2xl filter drop-shadow-xs">{icon}</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                    ₹{item.price}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 line-clamp-1">
                  {item.name}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                  {item.reason}
                </p>
              </div>

              <button
                onClick={() => handleAdd(item)}
                disabled={isAdded}
                className={`mt-2.5 w-full py-1.5 px-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer ${
                  isAdded
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 shadow-2xs'
                }`}
              >
                {isAdded ? (
                  <span>✓ Added</span>
                ) : (
                  <>
                    <Plus className="w-3 h-3" />
                    <span>Add</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
