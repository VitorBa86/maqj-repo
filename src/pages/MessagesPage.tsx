import { useState } from 'react';
import { Send, Search } from 'lucide-react';
import { cn } from '../lib/format';

const initialConversations = [
  {
    id: "c1",
    ownerName: "Carlos Mendes",
    machineTitle: "Trator New Holland T7.205",
    machineImage: "https://images.unsplash.com/photo-1592982537447-6f296c0989f6?auto=format&fit=crop&w=800&q=80",
    unread: 1,
    lastMessage: "O GPS está configurado para a área de Petrolina?",
    lastTime: "14:32",
    messages: [
      { sender: "owner", text: "Olá! A máquina está revisada e pronta para entrega.", time: "14:30" },
      { sender: "user", text: "Perfeito, vou precisar a partir de segunda-feira.", time: "14:31" },
      { sender: "user", text: "O GPS está configurado para a área de Petrolina?", time: "14:32" }
    ]
  },
  {
    id: "c2",
    ownerName: "Marcos Silva",
    machineTitle: "Colheitadeira Case IH 2388",
    machineImage: "https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=800&q=80",
    unread: 0,
    lastMessage: "Contrato confirmado via plataforma.",
    lastTime: "Ontem",
    messages: [
      { sender: "owner", text: "Boa tarde! Pagamento identificado.", time: "10:00" },
      { sender: "owner", text: "Contrato confirmado via plataforma.", time: "10:05" }
    ]
  }
];

export default function MessagesPage() {
  const [activeChatId, setActiveChatId] = useState("c1");
  const [text, setText] = useState('');
  
  const activeChat = initialConversations.find(c => c.id === activeChatId);

  return (
    <div className="flex h-full w-full bg-slate-50 overflow-hidden">
      
      {/* ─── Left Column (Conversations) ─── */}
      <div className={cn("w-full lg:w-80 border-r border-gray-200 bg-white flex flex-col shrink-0", activeChatId ? 'hidden lg:flex' : 'flex')}>
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Mensagens</h2>
        </div>
        
        <div className="p-4 py-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Buscar conversa..." 
              className="w-full bg-gray-50 border border-gray-200 text-sm rounded-lg pl-9 pr-4 py-2 outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500" 
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col">
            {initialConversations.map(conv => {
              const isActive = activeChatId === conv.id;
              return (
                <button
                  key={conv.id}
                  onClick={() => setActiveChatId(conv.id)}
                  className={cn(
                    "flex items-center gap-3 p-4 text-left border-b border-gray-50 transition-colors hover:bg-gray-50",
                    isActive && "bg-green-50/50 hover:bg-green-50/50"
                  )}
                >
                  <div className="relative w-12 h-12 shrink-0">
                    <img src={conv.machineImage} alt={conv.machineTitle} className="w-full h-full rounded-full object-cover border border-gray-200" />
                    {conv.unread > 0 && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-white">
                        {conv.unread}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <h4 className="font-semibold text-gray-900 truncate pr-2 text-sm">
                        {conv.ownerName}
                      </h4>
                      <span className="text-xs text-gray-400 shrink-0">
                        {conv.lastTime}
                      </span>
                    </div>
                    <p className={cn("text-xs truncate", conv.unread > 0 ? "text-gray-900 font-bold" : "text-gray-500")}>
                      {conv.lastMessage}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─── Right Column (Chat View) ─── */}
      <div className={cn("flex-1 flex flex-col bg-slate-50 min-w-0", !activeChatId ? 'hidden lg:flex' : 'flex')}>
        {!activeChat ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <p className="text-lg font-medium text-gray-500">Selecione uma conversa ao lado</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="h-16 px-4 lg:px-6 shrink-0 bg-white border-b border-gray-200 flex items-center justify-between shadow-sm z-10">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setActiveChatId("")}
                  className="lg:hidden p-2 -ml-2 text-gray-500 hover:text-gray-700"
                >
                  &larr;
                </button>
                <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
                  <img src={activeChat.machineImage} alt="Machine" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 leading-tight text-sm">{activeChat.ownerName}</h3>
                  <div className="flex items-center gap-1.5 text-[11px] text-green-600 font-medium mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    Online
                  </div>
                </div>
              </div>
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-xs font-semibold text-gray-700 truncate">{activeChat.machineTitle}</span>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 lg:p-6 flex flex-col gap-4">
              {activeChat.messages.map((msg, i) => {
                const isMe = msg.sender === 'user';
                return (
                  <div key={i} className={cn("flex flex-col max-w-[75%]", isMe ? 'self-end items-end' : 'self-start items-start')}>
                    <div className={cn(
                      "px-4 py-2.5 rounded-2xl shadow-sm text-sm",
                      isMe ? 'bg-green-600 text-white rounded-br-sm' : 'bg-white border border-gray-100 text-gray-800 rounded-bl-sm'
                    )}>
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium mt-1 px-1">
                      {msg.time}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-gray-200">
              <form onSubmit={e => e.preventDefault()} className="flex items-center gap-2 max-w-4xl mx-auto relative">
                <input
                  type="text"
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="Escreva uma mensagem..."
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-full h-12 px-5 outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 text-sm"
                />
                <button
                  type="submit"
                  disabled={!text.trim()}
                  className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                >
                  <Send className="w-5 h-5 ml-1" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>

    </div>
  );
}
