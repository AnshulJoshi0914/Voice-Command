import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ShoppingList } from './ShoppingList';
import { VoiceButton } from './VoiceButton';
import { Suggestions } from './Suggestions';
import { SearchResults } from './SearchResults';
import { useVoice } from './useVoice';
import { ShoppingItem, LANGUAGES, SuggestionResponse, SuggestionItem } from './types';
import * as store from './store';
import * as api from './api';
import { ShoppingCart, AlertCircle, Sparkles, Send, Search } from 'lucide-react';

const QUICK_PROMPTS = [
  'Add 2 milk and 1 dozen eggs',
  'Buy apples and bananas',
  'Find apples under ₹150',
  'Find milk under ₹70',
  'Check milk',
  'Clear list'
];

export default function App() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [language, setLanguage] = useState(LANGUAGES[0].code);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; msg: string; type?: 'info' | 'error' | 'success' }[]>([]);
  const [fallbackText, setFallbackText] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestionResponse>({ substitutes: [], seasonal: [], frequent: [] });
  
  // Search modal state
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMaxPrice, setSearchMaxPrice] = useState<number | undefined>(undefined);

  const toastIdRef = useRef(0);

  const showToast = useCallback((msg: string, type: 'info' | 'error' | 'success' = 'info') => {
    const id = ++toastIdRef.current;
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  }, []);

  const refreshSuggestions = useCallback(async (currentItems: ShoppingItem[]) => {
    try {
      const names = currentItems.map(i => i.name);
      const history = store.getHistory();
      const res = await api.getSuggestions(names, history);
      setSuggestions(res);
    } catch (e) {
      console.warn('Could not load suggestions:', e);
    }
  }, []);

  const handleProcessText = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    
    setIsProcessing(true);
    try {
      const intent = await api.parseVoice(trimmed, language);
      let updatedItems = store.getItems();
      
      switch (intent.action) {
        case 'SEARCH':
          setSearchQuery(intent.searchQuery || trimmed);
          setSearchMaxPrice(intent.maxPrice);
          setIsSearchOpen(true);
          showToast(intent.response || `Searching for ${intent.searchQuery}`, 'info');
          voice.speak(intent.response, language);
          break;

        case 'ADD':
          if (intent.items && intent.items.length > 0) {
            updatedItems = store.addItems(intent.items.map(i => ({
              ...i,
              category: i.category || 'Other'
            })));
            store.addToHistory(intent.items.map(i => i.name));
            setItems(updatedItems);
            refreshSuggestions(updatedItems);
          }
          showToast(intent.response, 'success');
          voice.speak(intent.response, language);
          break;

        case 'REMOVE':
          if (intent.items) {
            intent.items.forEach(intentItem => {
              const match = updatedItems.find(i => 
                i.name.toLowerCase().includes(intentItem.name.toLowerCase()) ||
                intentItem.name.toLowerCase().includes(i.name.toLowerCase())
              );
              if (match) {
                updatedItems = store.removeItem(match.id);
              }
            });
            setItems(updatedItems);
            refreshSuggestions(updatedItems);
          }
          showToast(intent.response, 'info');
          voice.speak(intent.response, language);
          break;

        case 'TOGGLE':
          if (intent.items) {
            intent.items.forEach(intentItem => {
              const match = updatedItems.find(i => 
                i.name.toLowerCase().includes(intentItem.name.toLowerCase()) ||
                intentItem.name.toLowerCase().includes(i.name.toLowerCase())
              );
              if (match) {
                updatedItems = store.toggleItem(match.id);
              }
            });
            setItems(updatedItems);
          }
          showToast(intent.response, 'info');
          voice.speak(intent.response, language);
          break;

        case 'CLEAR':
          store.clearItems();
          updatedItems = [];
          setItems([]);
          refreshSuggestions([]);
          showToast('Shopping list cleared.', 'info');
          voice.speak('Cleared your shopping list.', language);
          break;
      }
      
    } catch (err: any) {
      console.error('Error processing command:', err);
      showToast('Could not process command. Please try again.', 'error');
    } finally {
      setIsProcessing(false);
    }
  }, [language, showToast, refreshSuggestions]);

  const voice = useVoice({
    onResult: (finalText) => {
      handleProcessText(finalText);
    },
    onError: (errMsg) => {
      showToast(errMsg, 'error');
    }
  });

  useEffect(() => {
    const initialItems = store.getItems();
    setItems(initialItems);
    refreshSuggestions(initialItems);
  }, [refreshSuggestions]);

  const handleVoiceToggle = () => {
    if (voice.isListening) {
      voice.stopListening();
    } else {
      voice.startListening(language);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fallbackText.trim()) return;
    handleProcessText(fallbackText);
    setFallbackText('');
  };

  const handleAddSuggestion = (item: SuggestionItem) => {
    const updated = store.addItems([{
      name: item.name,
      quantity: 1,
      unit: item.unit || 'piece',
      category: item.category || 'Other',
      price: item.price
    }]);
    store.addToHistory([item.name]);
    setItems(updated);
    refreshSuggestions(updated);
    showToast(`Added ${item.name} to cart.`, 'success');
  };

  const handleAddFromSearch = (item: { name: string; category: string; unit: string; price: number }) => {
    const updated = store.addItems([{
      name: item.name,
      quantity: 1,
      unit: item.unit,
      category: item.category,
      price: item.price
    }]);
    store.addToHistory([item.name]);
    setItems(updated);
    refreshSuggestions(updated);
    showToast(`Added ${item.name} to cart.`, 'success');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-emerald-600 p-2 rounded-xl text-white shadow-sm">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 leading-none">Voice Cart</h1>
              <span className="text-[10px] text-slate-400 font-semibold tracking-wide">AI SHOPPING ASSISTANT</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSearchQuery('');
                setSearchMaxPrice(undefined);
                setIsSearchOpen(true);
              }}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              aria-label="Search catalog"
            >
              <Search className="w-4 h-4" />
            </button>

            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium py-1.5 px-2 focus:ring-2 focus:ring-emerald-500 outline-none text-slate-700 cursor-pointer"
            >
              {LANGUAGES.map(l => (
                <option key={l.code} value={l.code}>{l.flag} {l.label}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-md w-full mx-auto p-4 flex flex-col">
        {!voice.isSupported && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-2xl mb-4 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Microphone not supported in this browser</p>
              <p className="mt-0.5 text-amber-700">Open in Chrome/Edge, or use the interactive action chips below.</p>
            </div>
          </div>
        )}

        {voice.error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-2xl mb-4 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold block">Voice status</span>
              <span>{voice.error}</span>
            </div>
          </div>
        )}

        {/* Quick Voice Action Chips */}
        <div className="bg-emerald-50/70 border border-emerald-100/90 rounded-2xl p-3 mb-4 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-emerald-800 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Voice commands & sample prompts:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleProcessText(prompt)}
                disabled={isProcessing}
                className="bg-white hover:bg-emerald-100/80 border border-emerald-200/80 text-emerald-800 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors shadow-2xs active:scale-95 cursor-pointer disabled:opacity-50"
              >
                "{prompt}"
              </button>
            ))}
          </div>
        </div>

        {/* Smart Suggestions Carousel */}
        <Suggestions 
          suggestions={suggestions} 
          onAddItem={handleAddSuggestion} 
        />

        {/* Shopping List */}
        <ShoppingList 
          items={items}
          onToggle={(id) => {
            const updated = store.toggleItem(id);
            setItems(updated);
          }}
          onDelete={(id) => {
            const updated = store.removeItem(id);
            setItems(updated);
            refreshSuggestions(updated);
          }}
          onUpdateQty={(id, delta) => {
            const updated = store.updateQuantity(id, delta);
            setItems(updated);
            refreshSuggestions(updated);
          }}
          onClear={() => {
            if (window.confirm('Are you sure you want to clear your list?')) {
              store.clearItems();
              setItems([]);
              refreshSuggestions([]);
              showToast('Shopping list cleared.', 'info');
            }
          }}
        />
        
        {/* Fallback Text Input */}
        <form onSubmit={handleManualSubmit} className="mt-auto mb-24 bg-white p-2 rounded-2xl shadow-sm border border-slate-200 flex gap-2">
          <input 
            type="text" 
            value={fallbackText}
            onChange={e => setFallbackText(e.target.value)}
            placeholder="Type command (e.g. Find milk under $4)..."
            className="flex-1 bg-transparent outline-none px-3 text-xs text-slate-800 placeholder-slate-400"
          />
          <button 
            type="submit" 
            disabled={isProcessing || !fallbackText.trim()}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </main>

      {/* Floating Microphone Button */}
      <VoiceButton 
        isListening={voice.isListening}
        isProcessing={isProcessing}
        interimTranscript={voice.interimTranscript}
        onClick={handleVoiceToggle}
      />

      {/* Search Modal */}
      <SearchResults
        isOpen={isSearchOpen}
        initialQuery={searchQuery}
        initialMaxPrice={searchMaxPrice}
        onClose={() => setIsSearchOpen(false)}
        onAddItem={handleAddFromSearch}
      />

      {/* Toast Notifications */}
      <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none w-full max-w-md px-4">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className={`
              px-4 py-3 rounded-xl shadow-lg flex items-center justify-center text-center text-xs font-medium pointer-events-auto transition-all animate-bounce-short
              ${toast.type === 'error' ? 'bg-rose-900 text-rose-100' : toast.type === 'success' ? 'bg-slate-900 text-emerald-300' : 'bg-slate-900 text-white'}
            `}
          >
            {toast.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
