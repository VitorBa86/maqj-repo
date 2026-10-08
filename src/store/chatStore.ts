import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Machine } from '../data/mockData';
import { getMachine, getOwner } from '../data/mockData';
import { formatBRL, uid } from '../lib/format';

export interface ChatMessage {
  id: string;
  from: 'me' | 'owner';
  text: string;
  ts: number;
}

export interface Conversation {
  /** One conversation per machine listing (owner is derived from the machine). */
  id: string;
  machineId: string;
  ownerId: string;
  messages: ChatMessage[];
  unread: number;
  updatedAt: number;
}

interface ChatState {
  conversations: Record<string, Conversation>;
  activeId: string | null;
  isOpen: boolean;
  typing: Record<string, boolean>;
  openChat: (machineId: string) => void;
  setActive: (id: string | null) => void;
  closeChat: () => void;
  sendMessage: (conversationId: string, text: string) => void;
  markRead: (conversationId: string) => void;
}

const firstName = (n: string) => n.split(' ')[0];

const greeting = (m: Machine) => {
  const o = getOwner(m.ownerId);
  return `Olá! Aqui é ${firstName(o.name)}, da ${o.company}. Vi que você se interessou pelo ${m.name}. Como posso ajudar?`;
};

/** Lightweight rule-based responder so the demo chat feels alive. */
const buildReply = (m: Machine, text: string): string => {
  const t = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const has = (...k: string[]) => k.some((w) => t.includes(w));

  if (has('preco', 'valor', 'quanto', 'diaria', 'custa'))
    return `A diária do ${m.model} sai por ${formatBRL(m.dailyRate)}, com frete de ${formatBRL(m.deliveryFee)} na região de ${m.location.city}. Para períodos acima de 7 dias consigo um desconto especial.`;
  if (has('desconto', 'negoci', 'mais barato', 'abaixa'))
    return 'Consigo 10% de desconto para reservas acima de 7 dias. Faça a reserva pelo app e eu aplico o ajuste na confirmação 👍';
  if (has('dispon', 'livre', 'data', 'quando', 'semana'))
    return m.status === 'available'
      ? 'Está disponível sim! Você pode escolher as datas direto no anúncio e reservar — a confirmação é imediata.'
      : m.status === 'rented'
        ? 'No momento ela está alugada, mas libera em poucos dias. Posso te avisar assim que voltar?'
        : 'Ela está em manutenção preventiva, deve voltar em cerca de uma semana.';
  if (has('entrega', 'frete', 'leva', 'buscar', 'retir'))
    return `Faço a entrega e a retirada com prancha própria. O frete é ${formatBRL(m.deliveryFee)} até 30 km de ${m.location.city}.`;
  if (has('operador', 'motorista', 'tratorista'))
    return m.operatorAvailable
      ? 'Tenho operador experiente disponível por R$ 250/dia adicional. É só marcar a opção na reserva.'
      : 'Para essa máquina não tenho operador disponível, mas ela é bem simples de operar e explico tudo na entrega.';
  if (has('gps', 'piloto', 'tecnolog'))
    return `Sim! Ela conta com ${m.features.slice(0, 2).join(' e ').toLowerCase()}. Entrego já configurada para sua área.`;
  if (has('hora', 'revis', 'manuten', 'estado', 'conserv'))
    return `Ela tem ${m.hoursUsed.toLocaleString('pt-BR')} horas de uso e está com todas as revisões em dia. Posso mandar fotos atualizadas se quiser.`;
  if (has('foto', 'video', 'imagem'))
    return 'Claro! Vou separar algumas fotos e um vídeo dela funcionando e te envio ainda hoje.';
  if (has('obrigad', 'valeu', 'show', 'perfeito', 'beleza', 'ok'))
    return 'Eu que agradeço! Qualquer dúvida é só chamar aqui. 🚜';
  if (has('oi', 'ola', 'bom dia', 'boa tarde', 'boa noite'))
    return `Olá, tudo bem? Fico à disposição para tirar qualquer dúvida sobre o ${m.name}.`;
  return 'Entendi! Vou verificar e já te retorno. Se preferir, você também pode reservar direto pelo anúncio que eu confirmo rapidinho.';
};

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      conversations: {},
      activeId: null,
      isOpen: false,
      typing: {},

      openChat: (machineId) => {
        const m = getMachine(machineId);
        if (!m) return;
        const existing = get().conversations[machineId];
        if (!existing) {
          const now = Date.now();
          const conv: Conversation = {
            id: machineId,
            machineId,
            ownerId: m.ownerId,
            messages: [{ id: uid('msg'), from: 'owner', text: greeting(m), ts: now }],
            unread: 0,
            updatedAt: now,
          };
          set((s) => ({ conversations: { ...s.conversations, [machineId]: conv } }));
        }
        set({ activeId: machineId, isOpen: true });
        get().markRead(machineId);
      },

      setActive: (activeId) => {
        set({ activeId });
        if (activeId) get().markRead(activeId);
      },

      closeChat: () => set({ isOpen: false }),

      sendMessage: (conversationId, raw) => {
        const text = raw.replace(/[<>]/g, '').trim().slice(0, 1000);
        const conv = get().conversations[conversationId];
        const m = getMachine(conv?.machineId);
        if (!text || !conv || !m) return;

        const msg: ChatMessage = { id: uid('msg'), from: 'me', text, ts: Date.now() };
        set((s) => ({
          conversations: {
            ...s.conversations,
            [conversationId]: { ...conv, messages: [...conv.messages, msg], updatedAt: msg.ts },
          },
        }));

        // Simulated owner typing + reply
        const reply = buildReply(m, text);
        setTimeout(() => set((s) => ({ typing: { ...s.typing, [conversationId]: true } })), 500);
        setTimeout(
          () => {
            const current = get().conversations[conversationId];
            if (!current) return;
            const r: ChatMessage = { id: uid('msg'), from: 'owner', text: reply, ts: Date.now() };
            const viewing = get().isOpen && get().activeId === conversationId;
            set((s) => ({
              typing: { ...s.typing, [conversationId]: false },
              conversations: {
                ...s.conversations,
                [conversationId]: {
                  ...current,
                  messages: [...current.messages, r],
                  updatedAt: r.ts,
                  unread: viewing ? 0 : current.unread + 1,
                },
              },
            }));
          },
          1400 + Math.min(2200, reply.length * 18),
        );
      },

      markRead: (conversationId) =>
        set((s) => {
          const c = s.conversations[conversationId];
          if (!c || c.unread === 0) return s;
          return { conversations: { ...s.conversations, [conversationId]: { ...c, unread: 0 } } };
        }),
    }),
    {
      name: 'maqja-chat',
      version: 1,
      partialize: (s) => ({ conversations: s.conversations }),
    },
  ),
);

export const useUnreadTotal = () =>
  useChatStore((s) => Object.values(s.conversations).reduce((acc, c) => acc + c.unread, 0));
