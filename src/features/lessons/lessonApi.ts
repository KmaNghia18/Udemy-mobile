import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  videoUrl: string | null;
  videoSection: string;
  videoLength: number;
  orderIndex: number;
  isFreePreview: boolean;
}

export interface Material {
  id: number; lessonId: string; title: string; fileUrl: string; fileType: string; fileSize: number | null;
}

export const lessonApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getLessonsByCourse: b.query<ApiRes<Lesson[]>, string>({
      query: (courseId) => `/lessons/course/${courseId}`,
      providesTags: ['Lesson'],
    }),
    getLessonById: b.query<ApiRes<Lesson>, string>({
      query: (id) => `/lessons/${id}`,
      providesTags: ['Lesson'],
    }),
    getMaterials: b.query<ApiRes<Material[]>, string>({
      query: (lessonId) => `/materials/lesson/${lessonId}`,
      providesTags: ['Material'],
    }),
  }),
});

export const { useGetLessonsByCourseQuery, useGetLessonByIdQuery, useGetMaterialsQuery } = lessonApi;
