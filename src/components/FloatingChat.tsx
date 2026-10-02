import { useState, useRef, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import { useMachineStore } from '../store/machineStore';
import { motion, AnimatePresence } from 'framer-motion';

export default function FloatingChat() {
  const { isChatOpen, setIsChatOpen } = useMachineStore();
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when opened
  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isChatOpen]);

  if (!isChatOpen) return null;

  return (
    <AnimatePresence>
      {isChatOpen && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed inset-0 z-50 bg-white w-full h-full flex flex-col lg:inset-auto lg:bottom-4 lg:right-4 lg:w-80 lg:h-[400px] lg:rounded-t-xl lg:rounded-bl-xl lg:rounded-br-none lg:shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-green-700 flex items-center justify-between px-4 py-3 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-900 text-white flex items-center justify-center font-bold">
                JB
              </div>
              <div>
                <p className="text-white font-bold text-sm leading-tight">João Batista</p>
                <p className="text-green-200 text-xs font-medium">Online</p>
              </div>
            </div>
            <button
              onClick={() => setIsChatOpen(false)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-green-100 hover:bg-green-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="bg-slate-50 flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            <div className="flex justify-start">
              <div className="bg-white border border-gray-100 text-gray-800 text-sm px-4 py-2.5 rounded-2xl rounded-tl-sm shadow-sm max-w-[85%]">
                Olá! Vi que você se interessou pela minha máquina. Posso ajudar com alguma dúvida?
              </div>
            </div>
            <div className="flex justify-end">
              <div className="bg-green-100 text-green-900 text-sm px-4 py-2.5 rounded-2xl rounded-tr-sm shadow-sm max-w-[85%]">
                Oi João, gostaria de saber se ela já vem com o GPS calibrado para a região de Sorriso.
              </div>
            </div>
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="bg-white border-t border-gray-100 p-3 shrink-0 flex items-center gap-2">
            <input
              type="text"
              placeholder="Digite sua mensagem..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-all"
            />
            <button
              disabled={!message.trim()}
              className="w-10 h-10 rounded-full bg-green-700 text-white flex items-center justify-center hover:bg-green-800 transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4 ml-[-2px]" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
