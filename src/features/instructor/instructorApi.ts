import { baseApi } from '../../store/baseApi';

interface InstructorProfile {
  id: string;
  userId: string;
  bio: string | null;
  experience: number;
  averageRating: number;
  approved: boolean;
  createdAt: string;
  updatedAt: string;
}

export const instructorApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyInstructorProfile: builder.query<{ data: InstructorProfile }, void>({
      query: () => '/instructors/me',
      providesTags: ['Instructor'],
    }),
    registerInstructor: builder.mutation<{ data: InstructorProfile; message: string }, { bio: string; experience: number }>({
      query: (body) => ({
        url: '/instructors/register',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Instructor', 'Profile'],
    }),
  }),
});

export const {
  useGetMyInstructorProfileQuery,
  useRegisterInstructorMutation,
} = instructorApi;
