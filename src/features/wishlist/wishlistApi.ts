import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface WishlistItem {
  id: number;            // backend uses INTEGER auto-increment
  userId: string;
  targetType: string;
  targetId: string;
  createdAt: string;
  course?: {
    id: string;
    name: string;
    thumbnailUrl: string | null;
    price: number | string;           // DECIMAL
    averageRating: number | string;   // DECIMAL
    totalReviews: number;
    updatedAt?: string;
    instructor?: { user?: { name: string } };
  };
}

export const wishlistApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    toggleWishlist: b.mutation<ApiRes<{ liked: boolean }>, { targetType: string; targetId: string }>({
      query: (body) => ({ url: '/wishlists/toggle', method: 'POST', body }),
      invalidatesTags: ['Wishlist'],
    }),
    checkWishlist: b.query<ApiRes<{ liked: boolean }>, { targetType: string; targetId: string }>({
      query: (p) => `/wishlists/check?targetType=${p.targetType}&targetId=${p.targetId}`,
      providesTags: ['Wishlist'],
    }),
    batchCheckWishlist: b.mutation<ApiRes<Record<string, boolean>>, { targetType: string; targetIds: string[] }>({
      query: (body) => ({ url: '/wishlists/batch-check', method: 'POST', body }),
    }),
    getWishlistCourses: b.query<ApiRes<WishlistItem[]>, void>({
      query: () => '/wishlists/courses',
      providesTags: ['Wishlist'],
    }),
    getWishlistLessons: b.query<ApiRes<WishlistItem[]>, void>({
      query: () => '/wishlists/lessons',
      providesTags: ['Wishlist'],
    }),
  }),
});

export const {
  useToggleWishlistMutation, useCheckWishlistQuery,
  useBatchCheckWishlistMutation, useGetWishlistCoursesQuery, useGetWishlistLessonsQuery,
} = wishlistApi;
