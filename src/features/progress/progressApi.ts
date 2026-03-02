import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface ProgressData {
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
  completedLessonIds: string[];
}

export const progressApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getCourseProgress: b.query<ApiRes<ProgressData>, string>({
      query: (courseId) => `/progress/course/${courseId}`,
      providesTags: ['Progress'],
    }),
    getAllProgress: b.query<ApiRes<{ courseId: string; totalLessons: number; completedLessons: number; progressPercent: number }[]>, void>({
      query: () => '/progress',
      providesTags: ['Progress'],
    }),
    markComplete: b.mutation<void, string>({
      query: (lessonId) => ({ url: `/progress/${lessonId}/complete`, method: 'POST' }),
      invalidatesTags: ['Progress'],
    }),
    unmarkComplete: b.mutation<void, string>({
      query: (lessonId) => ({ url: `/progress/${lessonId}/complete`, method: 'DELETE' }),
      invalidatesTags: ['Progress'],
    }),
  }),
});

export const { useGetCourseProgressQuery, useGetAllProgressQuery, useMarkCompleteMutation, useUnmarkCompleteMutation } = progressApi;

