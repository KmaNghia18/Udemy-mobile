import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface CartItem {
  id: number;            // backend uses INTEGER auto-increment
  userId: string;
  courseId: string;
  createdAt: string;
  course?: {
    id: string;
    name: string;
    thumbnailUrl: string | null;
    averageRating: number | string;
    updatedAt?: string;
    priceTier?: { id: number; label: string; price: number | string };
  };
}

export const cartApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getCart: b.query<ApiRes<{ items: CartItem[]; totalPrice: number }>, void>({
      query: () => '/cart',
      providesTags: ['Cart'],
    }),
    getCartCount: b.query<ApiRes<{ count: number }>, void>({
      query: () => '/cart/count',
      providesTags: ['Cart'],
    }),
    addToCart: b.mutation<ApiRes<CartItem>, string>({
      query: (courseId) => ({ url: `/cart/${courseId}`, method: 'POST' }),
      invalidatesTags: ['Cart'],
    }),
    removeFromCart: b.mutation<void, string>({
      query: (courseId) => ({ url: `/cart/${courseId}`, method: 'DELETE' }),
      invalidatesTags: ['Cart'],
    }),
    clearCart: b.mutation<void, void>({
      query: () => ({ url: '/cart', method: 'DELETE' }),
      invalidatesTags: ['Cart'],
    }),
    validateCoupon: b.mutation<ApiRes<{ couponId: number; code: string; discountType: string; discountValue: number; originalPrice: number; discountAmount: number; finalPrice: number }>, { code: string; courseId: string }>({
      query: (body) => ({ url: '/coupons/validate', method: 'POST', body }),
    }),
  }),
});

export const {
  useGetCartQuery, useGetCartCountQuery,
  useAddToCartMutation, useRemoveFromCartMutation, useClearCartMutation,
  useValidateCouponMutation,
} = cartApi;
