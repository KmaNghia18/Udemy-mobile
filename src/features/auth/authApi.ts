import { baseApi } from '../../store/baseApi';
import type { User } from './authSlice';

interface AuthResponse {
  success: boolean;
  data: { accessToken: string; refreshToken: string; user: User };
}

interface MeResponse {
  success: boolean;
  data: User;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    login: b.mutation<AuthResponse, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    register: b.mutation<AuthResponse, { name: string; email: string; password: string }>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    getMe: b.query<MeResponse, void>({
      query: () => '/auth/me',
      providesTags: ['Profile'],
    }),
    logoutApi: b.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useGetMeQuery, useLogoutApiMutation } = authApi;

