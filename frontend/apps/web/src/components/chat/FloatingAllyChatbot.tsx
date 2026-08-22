import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Volume2,
  Minimize2,
  Maximize2,
  Trash2,
  Globe,
  GripHorizontal
} from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { BrandLogo } from '../BrandLogo';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ally';
  text: string;
  timestamp: string;
}

export const FloatingAllyChatbot: React.FC = () => {
  const { preferences, speak } = useAccessibility();
  const isLight = preferences.theme === 'light';
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ally',
      text: isKannada
        ? 'ನಮಸ್ಕಾರ! ನಾನು ಅಲೈ (ALLY) ಎಐ ಸಹಾಯಕ. ಯಾವುದೇ ಸರ್ಕಾರಿ ಸೇವೆ, ಫಾರ್ಮ್ ಭರ್ತಿ ಅಥವಾ ಪ್ರವೇಶಸಾಧ್ಯತೆ ಬಗ್ಗೆ ನನ್ನನ್ನು ಕೇಳಿ.'
        : 'Hello! I am ALLY, your AI Accessibility Assistant powered by Gemini 1.5 Flash. Ask me anything about filling forms, government portals, or navigating the web.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = (customText || inputText).trim();
    if (!textToSend || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8000/api/v1';
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          page_context: {
            language: preferences.preferredSpeechLang || 'en-IN',
            url: window.location.href,
            title: document.title
          }
        })
      });

      if (!res.ok) throw new Error('Failed to fetch AI reply');
      const data = await res.json();

      const aiReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ally',
        text: data.response || (isKannada ? 'ದಯವಿಟ್ಟು ಕ್ಷಮಿಸಿ, ಮರುಪ್ರಯತ್ನಿಸಿ.' : 'I apologize, could you please repeat that?'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiReply]);
    } catch (err) {
      const errorReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ally',
        text: isKannada
          ? 'ನಮಸ್ಕಾರ! ನಾನು ಅಲೈ (ALLY) ಎಐ ಸಹಾಯಕ. ಗೂಗಲ್ ಫಾರ್ಮ್‌ಗಳು ಮತ್ತು ನಾಗರಿಕ ಯೋಜನೆಗಳ ಬಗ್ಗೆ ನೀವು ಕೇಳಬಹುದು.'
          : "Hello! I'm ALLY. I can help you fill forms, explain difficult government terms, and assist with website accessibility.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorReply]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeakMessage = (text: string) => {
    speak(text);
  };

  const clearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        sender: 'ally',
        text: isKannada
          ? 'ಸಂಭಾಷಣೆ ತೆರವುಗೊಳಿಸಲಾಗಿದೆ. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?'
          : 'Chat history cleared. How can I help you today?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const quickPrompts = isKannada
    ? [
        'ಗೂಗಲ್ ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡುವುದು ಹೇಗೆ?',
        'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರಕ್ಕೆ ಯಾವ ದಾಖಲೆಗಳು ಬೇಕು?',
        'ಪ್ರವೇಶಸಾಧ್ಯತೆ ಶಾರ್ಟ್‌ಕಟ್‌ಗಳು ಯಾವುವು?'
      ]
    : [
        'How do I auto-fill Google Forms?',
        'What documents are needed for Income Certificate?',
        'What are the accessibility shortcuts?'
      ];

  return (
    <div className="fixed bottom-7 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            drag
            dragMomentum={false}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            className="pointer-events-auto cursor-grab active:cursor-grabbing"
            onClick={() => setIsOpen(true)}
          >
            <div className="relative group">
              {/* Outer pulsing neon ring */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full blur-md opacity-70 group-hover:opacity-100 animate-pulse transition duration-500" />
              {/* Floating Trigger Button */}
              <div className="relative flex items-center gap-2.5 px-4 py-3.5 rounded-full bg-zinc-950 border border-emerald-500/50 shadow-2xl text-white">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-emerald-500/10 shadow-md shrink-0 flex items-center justify-center border border-emerald-500/40 p-1">
                  <img src="/image.png" alt="ALLY" className="w-full h-full object-contain" />
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-xs font-black tracking-tight text-white flex items-center gap-1">
                    ALLY AI <Sparkles className="w-3 h-3 text-emerald-400 fill-emerald-400" />
                  </span>
                  <span className="text-[9px] font-mono font-bold text-emerald-400">Gemini 1.5 Flash</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop click target to close panel */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              drag
              dragMomentum={false}
              initial={{ opacity: 0, scale: 0.85, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 30 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="pointer-events-auto relative z-50 w-[360px] sm:w-[400px] h-[520px] rounded-3xl shadow-2xl overflow-hidden flex flex-col font-sans border backdrop-blur-2xl"
            style={{
              background: isLight ? 'rgba(255, 255, 255, 0.95)' : 'rgba(9, 14, 26, 0.95)',
              borderColor: isLight ? 'rgba(226, 232, 240, 0.9)' : 'rgba(16, 185, 129, 0.3)',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.5), 0 0 30px rgba(16, 185, 129, 0.15)'
            }}
          >
            {/* Draggable Header Bar */}
            <div
              className={`p-4 flex items-center justify-between border-b cursor-move select-none ${
                isLight ? 'bg-slate-100/90 border-slate-200 text-slate-900' : 'bg-[#050b14]/90 border-slate-800 text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-emerald-500/10 shadow-md shrink-0 flex items-center justify-center border border-emerald-500/40 p-1">
                  <img src="/image.png" alt="ALLY" className="w-full h-full object-contain" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <strong className="text-xs font-black tracking-tight">ALLY AI Assistant</strong>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-500 block">
                    Google Gemini 1.5 Flash
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={clearChat}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800/40 transition"
                  title="Clear conversation"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition"
                  title="Close chat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Drag Handle Indicator */}
            <div className="w-full py-1 flex items-center justify-center opacity-30 text-slate-500">
              <GripHorizontal className="w-4 h-4" />
            </div>

            {/* Chat Messages List */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                      msg.sender === 'user'
                        ? 'bg-emerald-500 text-black font-bold'
                        : isLight
                        ? 'bg-slate-200 text-slate-800'
                        : 'bg-zinc-800 text-emerald-400'
                    }`}
                  >
                    {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                  </div>

                  <div
                    className={`max-w-[78%] rounded-2xl p-3 space-y-1 ${
                      msg.sender === 'user'
                        ? 'bg-emerald-500 text-black font-medium shadow-md shadow-emerald-500/10'
                        : isLight
                        ? 'bg-slate-100 text-slate-800 border border-slate-200'
                        : 'bg-[#0f172a] text-slate-200 border border-slate-800'
                    }`}
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    <div className="flex items-center justify-between text-[9px] opacity-60 pt-0.5 font-mono">
                      <span>{msg.timestamp}</span>
                      {msg.sender === 'ally' && (
                        <button
                          onClick={() => handleSpeakMessage(msg.text)}
                          className="hover:opacity-100 flex items-center gap-0.5 ml-2"
                          title="Read message aloud"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-xl bg-zinc-800 text-emerald-400 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className={`p-3 rounded-2xl ${isLight ? 'bg-slate-100' : 'bg-[#0f172a] border border-slate-800'}`}>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompt Suggestions */}
            <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto no-scrollbar">
              {quickPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(prompt)}
                  className={`text-[10px] whitespace-nowrap px-2.5 py-1 rounded-full border transition shrink-0 ${
                    isLight
                      ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                      : 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-300'
                  }`}
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Message Input Box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className={`p-3 border-t flex items-center gap-2 ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#050b14] border-slate-800'
              }`}
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={isKannada ? 'ಇಲ್ಲಿ ಸಂದೇಶ ಟೈಪ್ ಮಾಡಿ...' : 'Ask ALLY anything...'}
                className={`flex-1 px-3.5 py-2.5 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 transition border ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                    : 'bg-[#0b1329] border-slate-800 text-white placeholder-slate-500'
                }`}
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black transition shadow-md shadow-emerald-500/20"
                title="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        </>
      )}
      </AnimatePresence>
    </div>
  );
};
