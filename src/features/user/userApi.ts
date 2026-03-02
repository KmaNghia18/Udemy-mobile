import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface UserProfile {
  id: string; name: string; email: string; role: string; avatarUrl: string | null; createdAt: string;
}

export const userApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getProfile: b.query<ApiRes<UserProfile>, void>({
      query: () => '/users/profile',
      providesTags: ['Profile'],
    }),
    updateProfile: b.mutation<ApiRes<UserProfile>, { name: string }>({
      query: (body) => ({ url: '/users/profile', method: 'PUT', body }),
      invalidatesTags: ['Profile'],
    }),
    updateAvatar: b.mutation<ApiRes<UserProfile>, FormData>({
      query: (body) => ({ url: '/users/avatar', method: 'PUT', body }),
      invalidatesTags: ['Profile'],
    }),
    removeAvatar: b.mutation<void, void>({
      query: () => ({ url: '/users/avatar', method: 'DELETE' }),
      invalidatesTags: ['Profile'],
    }),
  }),
});

export const { useGetProfileQuery, useUpdateProfileMutation, useUpdateAvatarMutation, useRemoveAvatarMutation } = userApi;

