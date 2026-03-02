import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface Notification {
  id: string; userId: string; type: string; title: string; message: string;
  isRead: boolean; data: Record<string, any> | null; createdAt: string;
}

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getNotifications: b.query<ApiRes<{ notifications: Notification[]; total: number; page: number; limit: number }>, { page?: number; limit?: number } | void>({
      query: (params) => {
        const p = params || {};
        const qs = new URLSearchParams();
        if (p.page) qs.set('page', String(p.page));
        if (p.limit) qs.set('limit', String(p.limit));
        return `/notifications?${qs.toString()}`;
      },
      providesTags: ['Notification'],
    }),
    getUnreadNotifCount: b.query<ApiRes<{ count: number }>, void>({
      query: () => '/notifications/unread-count',
      providesTags: ['Notification'],
    }),
    markNotifRead: b.mutation<void, string>({
      query: (id) => ({ url: `/notifications/${id}/read`, method: 'PATCH' }),
      invalidatesTags: ['Notification'],
    }),
    markAllNotifRead: b.mutation<void, void>({
      query: () => ({ url: '/notifications/read-all', method: 'PATCH' }),
      invalidatesTags: ['Notification'],
    }),
    deleteNotif: b.mutation<void, string>({
      query: (id) => ({ url: `/notifications/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Notification'],
    }),
    clearReadNotifs: b.mutation<void, void>({
      query: () => ({ url: '/notifications/clear', method: 'DELETE' }),
      invalidatesTags: ['Notification'],
    }),
  }),
});

export const {
  useGetNotificationsQuery, useGetUnreadNotifCountQuery,
  useMarkNotifReadMutation, useMarkAllNotifReadMutation,
  useDeleteNotifMutation, useClearReadNotifsMutation,
} = notificationApi;
