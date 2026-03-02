import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface Conversation {
  id: string; userId: string; instructorId: string; lastMessage: string | null; lastMessageAt: string | null;
  user?: { id: string; name: string; avatarUrl: string | null; email: string };
  instructor?: { id: string; user?: { id: string; name: string; avatarUrl: string | null } };
}

export interface Message {
  id: string; conversationId: string; senderId: string;
  type: 'text' | 'image';
  content: string | null;
  imageUrl: string | null;
  isRead: boolean;
  createdAt: string; sender?: { id: string; name: string; avatarUrl: string | null };
}

export const chatApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getConversations: b.query<ApiRes<Conversation[]>, void>({
      query: () => '/chat/conversations',
      providesTags: ['Chat'],
    }),
    createConversation: b.mutation<ApiRes<Conversation>, { instructorId: string }>({
      query: (body) => ({ url: '/chat/conversations', method: 'POST', body }),
      invalidatesTags: ['Chat'],
    }),
    getMessages: b.query<ApiRes<{ messages: Message[]; total: number }>, { convId: string; page?: number; limit?: number }>({
      query: ({ convId, page = 1, limit = 50 }) => `/chat/conversations/${convId}/messages?page=${page}&limit=${limit}`,
      providesTags: ['Chat'],
    }),
    sendMessage: b.mutation<ApiRes<Message>, { convId: string; content: string }>({
      query: ({ convId, content }) => ({ url: `/chat/conversations/${convId}/messages`, method: 'POST', body: { content } }),
      invalidatesTags: ['Chat'],
    }),
    sendImageMessage: b.mutation<ApiRes<Message>, { convId: string; imageUri: string; caption?: string }>({
      query: ({ convId, imageUri, caption }) => {
        const fd = new FormData();
        fd.append('image', { uri: imageUri, name: 'chat_image.jpg', type: 'image/jpeg' } as any);
        if (caption) fd.append('caption', caption);
        return { url: `/chat/conversations/${convId}/images`, method: 'POST', body: fd };
      },
      invalidatesTags: ['Chat'],
    }),
    markRead: b.mutation<ApiRes<{ markedCount: number }>, string>({
      query: (convId) => ({ url: `/chat/conversations/${convId}/read`, method: 'PATCH' }),
      invalidatesTags: ['Chat'],
    }),
    getUnreadCount: b.query<ApiRes<{ unreadCount: number }>, void>({
      query: () => '/chat/unread-count',
      providesTags: ['Chat'],
    }),
  }),
});

export const {
  useGetConversationsQuery, useCreateConversationMutation,
  useGetMessagesQuery, useSendMessageMutation, useSendImageMessageMutation,
  useMarkReadMutation, useGetUnreadCountQuery,
} = chatApi;
