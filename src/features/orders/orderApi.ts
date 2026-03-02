import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface Order {
  id: string;
  userId: string;
  courseId: string;
  price: number | string;            // DECIMAL — giá gốc
  discountAmount: number | string;    // DECIMAL — số tiền giảm
  finalPrice: number | string;        // DECIMAL — thực trả
  couponCode: string | null;
  paymentMethod: string | null;
  paymentId: string | null;
  status: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  course?: { id: string; name: string; thumbnailUrl: string | null; instructor?: { user?: { name: string } } };
}

export const orderApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getMyOrders: b.query<ApiRes<Order[]>, void>({
      query: () => '/orders/my',
      providesTags: ['Order'],
    }),
    checkPurchased: b.query<ApiRes<{ purchased: boolean }>, string>({
      query: (courseId) => `/orders/check/${courseId}`,
    }),
    createOrder: b.mutation<ApiRes<Order>, { courseId: string; couponCode?: string; paymentMethod?: string }>({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      invalidatesTags: ['Order', 'Cart', 'Course'],
    }),
    completeOrder: b.mutation<ApiRes<Order>, { id: string; paymentId?: string }>({
      query: ({ id, ...body }) => ({ url: `/orders/${id}/complete`, method: 'PATCH', body }),
      invalidatesTags: ['Order', 'Course'],
    }),
    cancelOrder: b.mutation<ApiRes<Order>, string>({
      query: (id) => ({ url: `/orders/${id}/cancel`, method: 'PATCH' }),
      invalidatesTags: ['Order'],
    }),
  }),
});

export const {
  useGetMyOrdersQuery, useCheckPurchasedQuery,
  useCreateOrderMutation, useCompleteOrderMutation, useCancelOrderMutation,
} = orderApi;
