import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface Certificate {
  id: string;
  userId: string;
  courseId: string;
  certificateCode: string;
  userNameAtIssue: string;
  courseNameAtIssue: string;
  mentorNameAtIssue: string;
  issueDate: string;
  createdAt: string;
}

export const certificateApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getMyCertificates: b.query<ApiRes<Certificate[]>, void>({
      query: () => '/certificates/my',
      providesTags: ['Certificate'],
    }),
    getCourseCertificate: b.query<ApiRes<Certificate>, string>({
      query: (courseId) => `/certificates/course/${courseId}`,
      providesTags: ['Certificate'],
    }),
    issueCertificate: b.mutation<ApiRes<Certificate>, string>({
      query: (courseId) => ({ url: `/certificates/course/${courseId}`, method: 'POST' }),
      invalidatesTags: ['Certificate'],
    }),
    verifyCertificate: b.query<ApiRes<Certificate>, string>({
      query: (code) => `/certificates/verify/${code}`,
    }),
  }),
});

export const {
  useGetMyCertificatesQuery, useGetCourseCertificateQuery,
  useIssueCertificateMutation, useVerifyCertificateQuery,
} = certificateApi;
