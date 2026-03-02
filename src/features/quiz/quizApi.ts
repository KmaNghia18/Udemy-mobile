import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface QuizQuestion {
  id: string; lessonId: string; question: string; questionType: string; imageUrl: string | null;
  orderIndex: number;
  answers: { id: string; content: string }[];
}

export interface QuizAttempt {
  id: string; lessonId: string; score: number; totalQuestions: number; correctAnswers: number;
  passed: boolean; createdAt: string;
}

export const quizApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getQuiz: b.query<ApiRes<QuizQuestion[]>, string>({
      query: (lessonId) => `/lessons/${lessonId}/quiz`,
      providesTags: ['Quiz'],
    }),
    submitQuiz: b.mutation<ApiRes<QuizAttempt>, { lessonId: string; answers: { questionId: string; answerId: string }[] }>({
      query: ({ lessonId, answers }) => ({ url: `/lessons/${lessonId}/quiz/submit`, method: 'POST', body: { answers } }),
      invalidatesTags: ['Quiz'],
    }),
    getAttempts: b.query<ApiRes<QuizAttempt[]>, string>({
      query: (lessonId) => `/lessons/${lessonId}/quiz/attempts`,
      providesTags: ['Quiz'],
    }),
  }),
});

export const { useGetQuizQuery, useSubmitQuizMutation, useGetAttemptsQuery } = quizApi;
