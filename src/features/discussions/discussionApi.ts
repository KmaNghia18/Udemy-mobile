import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface Discussion {
  id: string; lessonId: string; userId: string; content: string; parentId: string | null;
  createdAt: string; updatedAt: string;
  author?: { id: string; name: string; avatarUrl: string | null };
  replies?: Discussion[];
}

export interface DiscussionsResponse { discussions: Discussion[]; total: number }

export const discussionApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getDiscussions: b.query<ApiRes<DiscussionsResponse>, string>({
      query: (lessonId) => `/lessons/${lessonId}/discussions`,
      providesTags: ['Discussion'],
    }),
    getDiscussionCount: b.query<ApiRes<{ count: number }>, string>({
      query: (lessonId) => `/lessons/${lessonId}/discussions/count`,
    }),
    createDiscussion: b.mutation<ApiRes<Discussion>, { lessonId: string; content: string; parentId?: string }>({
      query: ({ lessonId, ...body }) => ({ url: `/lessons/${lessonId}/discussions`, method: 'POST', body }),
      invalidatesTags: ['Discussion'],
    }),
    updateDiscussion: b.mutation<ApiRes<Discussion>, { lessonId: string; id: string; content: string }>({
      query: ({ lessonId, id, ...body }) => ({ url: `/lessons/${lessonId}/discussions/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Discussion'],
    }),
    deleteDiscussion: b.mutation<void, { lessonId: string; id: string }>({
      query: ({ lessonId, id }) => ({ url: `/lessons/${lessonId}/discussions/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Discussion'],
    }),
  }),
});

export const {
  useGetDiscussionsQuery, useGetDiscussionCountQuery,
  useCreateDiscussionMutation, useUpdateDiscussionMutation, useDeleteDiscussionMutation,
} = discussionApi;
