import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface ReviewReply {
  id: string;
  reviewType: 'course' | 'instructor';
  reviewId: string;
  instructorId: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export const reviewReplyApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    replyCourseReview: b.mutation<ApiRes<ReviewReply>, { reviewId: string; comment: string }>({
      query: ({ reviewId, comment }) => ({ url: `/course-reviews/${reviewId}/reply`, method: 'POST', body: { comment } }),
      invalidatesTags: ['Review'],
    }),
    replyInstructorReview: b.mutation<ApiRes<ReviewReply>, { instructorId: string; reviewId: string; comment: string }>({
      query: ({ instructorId, reviewId, comment }) => ({ url: `/instructors/${instructorId}/reviews/${reviewId}/reply`, method: 'POST', body: { comment } }),
      invalidatesTags: ['Review'],
    }),
    updateReply: b.mutation<ApiRes<ReviewReply>, { id: string; comment: string }>({
      query: ({ id, comment }) => ({ url: `/review-replies/${id}`, method: 'PUT', body: { comment } }),
      invalidatesTags: ['Review'],
    }),
    deleteReply: b.mutation<void, string>({
      query: (id) => ({ url: `/review-replies/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Review'],
    }),
  }),
});

export const {
  useReplyCourseReviewMutation, useReplyInstructorReviewMutation,
  useUpdateReplyMutation, useDeleteReplyMutation,
} = reviewReplyApi;
