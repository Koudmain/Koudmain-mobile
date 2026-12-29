import { IConversation } from '@/types/conversation';
import { IMessage } from '@/types/message';
import { apiFetch } from '@koudmain/ui/utils/api';

export const chatService = {
  getMessages: async (token: string, conversationId: number) => {
    return apiFetch<IMessage[]>(`/chat/conversations/${conversationId}/messages`, {
      method: 'GET',
      token: token,
    });
  },

  getCompanyConversation: async (token: string, companyId: number) => {
    console.log('Fetching conversations for company ID:', companyId);
    return apiFetch<IConversation[]>(`/chat/company/${companyId}/conversations`, {
      method: 'GET',
      token: token,
    });
  },

  getOneCompanyConversation: async (token: string, conversationId: number) => {
    return apiFetch<IConversation>(`/chat/company/conversations/${conversationId}`, {
      method: 'GET',
      token: token,
    });
  },

  // Returns the existing conversation when there is already one, e.g. the candidate applied with a message.
  findOrCreateConversation: async (
    token: string,
    data: { publicationId: number; workerId: number; companyId: number },
  ) => {
    return apiFetch<Pick<IConversation, 'id'>>('/chat/conversations', {
      method: 'POST',
      token: token,
      body: data,
    });
  },

  sendMessage: async (token: string, conversationId: number, content: string) => {
    return apiFetch<IMessage>('/chat/messages', {
      method: 'POST',
      token: token,
      body: {
        conversationId,
        content,
      },
    });
  },
};
