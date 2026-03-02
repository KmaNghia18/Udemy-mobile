import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface Review {
  id: string; userId: string; courseId?: string; instructorId?: string; rating: number; comment: string;
  createdAt: string; reviewer?: { id: string; name: string; avatarUrl: string | null };
  reply?: { id: string; comment: string; createdAt: string; instructorId: string };
}

export interface ReviewsResponse { reviews: Review[]; averageRating: number; total: number }

export const reviewApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getCourseReviews: b.query<ApiRes<ReviewsResponse>, string>({
      query: (courseId) => `/course-reviews/course/${courseId}`,
      providesTags: ['Review'],
    }),
    createCourseReview: b.mutation<ApiRes<Review>, { courseId: string; rating: number; comment: string }>({
      query: ({ courseId, ...body }) => ({ url: `/course-reviews/course/${courseId}`, method: 'POST', body }),
      invalidatesTags: ['Review', 'Course'],
    }),
    updateCourseReview: b.mutation<ApiRes<Review>, { id: string; rating: number; comment: string }>({
      query: ({ id, ...body }) => ({ url: `/course-reviews/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Review'],
    }),
    deleteCourseReview: b.mutation<void, string>({
      query: (id) => ({ url: `/course-reviews/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Review'],
    }),
    getInstructorReviews: b.query<ApiRes<ReviewsResponse>, string>({
      query: (instructorId) => `/instructors/${instructorId}/reviews`,
      providesTags: ['Review'],
    }),
    createInstructorReview: b.mutation<ApiRes<Review>, { instructorId: string; rating: number; comment: string }>({
      query: ({ instructorId, ...body }) => ({ url: `/instructors/${instructorId}/reviews`, method: 'POST', body }),
      invalidatesTags: ['Review'],
    }),
  }),
});

export const {
  useGetCourseReviewsQuery, useCreateCourseReviewMutation,
  useUpdateCourseReviewMutation, useDeleteCourseReviewMutation,
  useGetInstructorReviewsQuery, useCreateInstructorReviewMutation,
} = reviewApi;
