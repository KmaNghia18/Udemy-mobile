import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_URL } from '../constants/api';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as { auth: { token: string | null } }).auth.token;
      if (token) headers.set('Authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: [
    'Course', 'Lesson', 'Material', 'Category', 'Instructor',
    'Cart', 'Order', 'Wishlist', 'Review', 'Discussion',
    'Note', 'Quiz', 'Notification', 'Progress', 'Certificate', 'Chat',
    'Profile',
  ],
  endpoints: () => ({}),
});
