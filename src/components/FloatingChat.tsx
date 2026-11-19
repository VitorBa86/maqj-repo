import { useRef, useEffect, useState } from 'react';
import { X, Send } from 'lucide-react';
import { useChatStore } from '../store/chatStore';
import { getOwner, getMachine } from '../data/mockData';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/format';

export default function FloatingChat() {
  const { isOpen, activeId, closeChat, conversations, sendMessage, typing } = useChatStore();
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const conversation = activeId ? conversations[activeId] : null;
  const owner = conversation ? getOwner(conversation.ownerId) : null;
  const machine = activeId ? getMachine(activeId) : null;
  const isTyping = activeId ? typing[activeId] : false;

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, conversation?.messages.length, isTyping]);

  if (!isOpen || !conversation || !owner) return null;

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (message.trim() && activeId) {
      sendMessage(activeId, message);
      setMessage('');
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed inset-0 z-[600] bg-white w-full h-full flex flex-col sm:inset-auto sm:bottom-4 sm:right-4 sm:w-[360px] sm:h-[480px] sm:rounded-2xl sm:shadow-2xl overflow-hidden border border-slate-200"
      >
        {/* Header */}
        <div className="bg-brand-600 flex items-center justify-between px-4 py-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-800 text-white flex items-center justify-center font-bold shadow-inner">
              {owner.name.charAt(0)}
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-tight">{owner.name}</p>
              <p className="text-brand-100 text-xs font-medium truncate w-48">{owner.company}</p>
            </div>
          </div>
          <button
            onClick={closeChat}
            className="w-8 h-8 rounded-full flex items-center justify-center text-brand-50 hover:bg-brand-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Machine Context Banner */}
        {machine && (
           <div className="bg-brand-50 px-4 py-2 flex items-center gap-3 border-b border-brand-100 shrink-0">
             <img src={machine.images[0].src} alt={machine.name} className="w-10 h-10 rounded object-cover shadow-sm" />
             <div className="min-w-0">
               <p className="text-xs text-brand-700 font-semibold uppercase tracking-wider">Sobre o anúncio</p>
               <p className="text-sm font-bold text-slate-800 truncate">{machine.name}</p>
             </div>
           </div>
        )}

        {/* Messages Area */}
        <div className="bg-slate-50 flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {conversation.messages.map((msg, idx) => {
            const isMe = msg.from === 'me';
            const showTail = idx === conversation.messages.length - 1 || conversation.messages[idx + 1].from !== msg.from;
            return (
              <div key={msg.id} className={cn("flex", isMe ? "justify-end" : "justify-start")}>
                <div className={cn(
                  "px-4 py-2.5 text-sm max-w-[85%] shadow-sm",
                  isMe ? "bg-brand-600 text-white rounded-2xl rounded-tr-sm" : "bg-white border border-slate-100 text-slate-800 rounded-2xl rounded-tl-sm",
                  !showTail && (isMe ? "rounded-tr-2xl" : "rounded-tl-2xl")
                )}>
                  {msg.text}
                </div>
              </div>
            );
          })}
          
          {isTyping && (
             <div className="flex justify-start">
               <div className="bg-white border border-slate-100 text-slate-500 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm max-w-[85%] flex gap-1">
                 <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                 <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                 <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSend} className="bg-white border-t border-slate-100 p-3 pb-[max(env(safe-area-inset-bottom,12px),12px)] shrink-0 flex items-center gap-2">
          <input
            type="text"
            placeholder="Escreva uma mensagem..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
          />
          <button
            type="submit"
            disabled={!message.trim()}
            className="w-10 h-10 rounded-full bg-brand-600 text-white flex items-center justify-center hover:bg-brand-700 transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4 ml-[-2px]" />
          </button>
        </form>
      </motion.div>
    </AnimatePresence>
  );
}
