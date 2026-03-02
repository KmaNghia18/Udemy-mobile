import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface Note {
  id: number; lessonId: string; userId: string; content: string;
  timestamp: number | null; createdAt: string; updatedAt: string;
}

export const noteApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getNotes: b.query<ApiRes<Note[]>, string>({
      query: (lessonId) => `/notes/lesson/${lessonId}`,
      providesTags: ['Note'],
    }),
    createNote: b.mutation<ApiRes<Note>, { lessonId: string; content: string; timestamp?: number }>({
      query: ({ lessonId, ...body }) => ({ url: `/notes/lesson/${lessonId}`, method: 'POST', body }),
      invalidatesTags: ['Note'],
    }),
    updateNote: b.mutation<ApiRes<Note>, { id: number; content: string }>({
      query: ({ id, ...body }) => ({ url: `/notes/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Note'],
    }),
    deleteNote: b.mutation<void, number>({
      query: (id) => ({ url: `/notes/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Note'],
    }),
  }),
});

export const { useGetNotesQuery, useCreateNoteMutation, useUpdateNoteMutation, useDeleteNoteMutation } = noteApi;
