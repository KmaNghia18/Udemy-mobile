import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface Promotion {
  id: number;
  name: string;
  description: string | null;
  discountPercent: number | string;
  scope: 'all' | 'specific_tiers' | 'specific_categories';
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

export const promotionApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getActivePromotions: b.query<ApiRes<Promotion[]>, void>({
      query: () => '/promotions/active',
    }),
  }),
});

export const { useGetActivePromotionsQuery } = promotionApi;
