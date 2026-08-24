import React from 'react';
import { Mic, Loader2, Volume2 } from 'lucide-react';

interface VoiceButtonProps {
  isListening: boolean;
  isProcessing: boolean;
  interimTranscript: string;
  onClick: () => void;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  isListening,
  isProcessing,
  interimTranscript,
  onClick
}) => {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-50 pointer-events-none">
      {/* Live Transcript Pill */}
      {isListening && (
        <div className="bg-slate-900/90 backdrop-blur-sm text-white px-4 py-2 rounded-full text-xs font-medium max-w-[85vw] truncate shadow-xl border border-white/10 flex items-center gap-2 animate-pulse pointer-events-auto">
          <Volume2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{interimTranscript || 'Listening... Speak your command'}</span>
        </div>
      )}
      
      {/* Floating Action Button */}
      <button
        onClick={onClick}
        disabled={isProcessing}
        aria-label={isListening ? 'Stop listening' : 'Start voice command'}
        className={`
          pointer-events-auto relative w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 active:scale-95 cursor-pointer
          ${isListening 
            ? 'bg-rose-500 text-white ring-4 ring-rose-300/50 scale-105' 
            : isProcessing
              ? 'bg-slate-200 text-slate-400'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white ring-4 ring-emerald-500/20'
          }
        `}
      >
        {isListening && (
          <>
            <span className="absolute inset-0 rounded-full animate-ping bg-rose-400 opacity-30" />
            <span className="absolute -inset-1 rounded-full animate-pulse bg-rose-400/20" />
          </>
        )}
        
        {isProcessing ? (
          <Loader2 className="w-7 h-7 animate-spin" />
        ) : (
          <Mic className={`w-7 h-7 relative z-10 transition-transform ${isListening ? 'scale-110' : ''}`} />
        )}
      </button>
    </div>
  );
};
