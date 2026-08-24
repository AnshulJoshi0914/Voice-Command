import { useState, useCallback, useRef, useEffect } from 'react';

// @ts-ignore
const SpeechRecognition = typeof window !== 'undefined' 
  // @ts-ignore
  ? (window.SpeechRecognition || window.webkitSpeechRecognition) 
  : null;

interface UseVoiceOptions {
  onResult?: (transcript: string) => void;
  onError?: (error: string) => void;
}

export function useVoice(options?: UseVoiceOptions) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const accumulatedRef = useRef<string>('');
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const isSupported = !!SpeechRecognition;

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.warn('Error stopping recognition:', e);
      }
    }
  }, []);

  const startListening = useCallback((lang: string) => {
    if (!isSupported) {
      const msg = 'Web Speech API is not supported in this browser. Please use Chrome or Edge, or type commands below.';
      setError(msg);
      optionsRef.current?.onError?.(msg);
      return;
    }

    // Stop any existing instance
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
      recognitionRef.current = null;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = lang || 'en-US';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      accumulatedRef.current = '';
      setTranscript('');
      setInterimTranscript('');
      setError(null);

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i];
          const text = item[0]?.transcript || '';
          if (item.isFinal) {
            final += text;
          } else {
            interim += text;
          }
        }

        const currentText = (final || interim).trim();
        if (currentText) {
          accumulatedRef.current = currentText;
        }

        setInterimTranscript(interim);
        if (final) {
          setTranscript(final);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        
        let errorMsg = event.error;
        if (event.error === 'not-allowed') {
          errorMsg = 'Microphone permission blocked. Please click the camera/mic icon in the browser address bar to allow access.';
        } else if (event.error === 'network') {
          errorMsg = 'Browser Speech recognition network error (Chrome speech server is unreachable or offline). You can type commands or tap the quick action chips below.';
        } else if (event.error === 'no-speech') {
          errorMsg = 'No speech detected. Please speak clearly into your mic.';
        }
        
        setError(errorMsg);
        if (event.error !== 'no-speech') {
          optionsRef.current?.onError?.(errorMsg);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
        
        const finalText = accumulatedRef.current.trim();
        if (finalText) {
          setTranscript(finalText);
          optionsRef.current?.onResult?.(finalText);
          accumulatedRef.current = '';
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e: any) {
      console.error('Failed to start speech recognition:', e);
      setIsListening(false);
      setError(e.message || 'Failed to start microphone');
      optionsRef.current?.onError?.('Failed to access microphone.');
    }
  }, [isSupported]);

  const speak = useCallback((text: string, lang: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang || 'en-US';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis failed:', e);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
    };
  }, []);

  return {
    isListening,
    transcript,
    interimTranscript,
    isSupported,
    error,
    startListening,
    stopListening,
    speak
  };
}
