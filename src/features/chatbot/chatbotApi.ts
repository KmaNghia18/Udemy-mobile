import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface ChatbotMsg {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export const chatbotApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    sendChatbotMessage: b.mutation<ApiRes<{ userMsg: ChatbotMsg; aiMsg: ChatbotMsg }>, string>({
      query: (message) => ({ url: '/chatbot/message', method: 'POST', body: { message } }),
    }),
    getChatbotHistory: b.query<ApiRes<{ messages: ChatbotMsg[]; total: number }>, void>({
      query: () => '/chatbot/history?limit=100',
    }),
    clearChatbotHistory: b.mutation<ApiRes<{ deleted: number }>, void>({
      query: () => ({ url: '/chatbot/history', method: 'DELETE' }),
    }),
  }),
});

export const {
  useSendChatbotMessageMutation,
  useGetChatbotHistoryQuery,
  useClearChatbotHistoryMutation,
} = chatbotApi;
