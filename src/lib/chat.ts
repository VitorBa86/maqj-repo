import { navigate } from '../store/appStore';
import { useChatStore } from '../store/chatStore';

/**
 * Abre a conversa com o proprietário de uma máquina.
 * No celular leva para a tela de Mensagens; no desktop abre o chat flutuante.
 */
export const startChat = (machineId: string) => {
  useChatStore.getState().openChat(machineId);
  if (!window.matchMedia('(min-width: 1024px)').matches) navigate({ name: 'messages' });
};
