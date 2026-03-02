import { baseApi } from '../../store/baseApi';

interface ApiRes<T> { success: boolean; data: T }

export interface Course {
  id: string;
  instructorId: string | null;
  name: string;
  description: string;
  tags: string | null;
  level: string | null;
  price: number | string;           // DECIMAL — may be string from Sequelize
  priceTierId: number | null;
  estimatedPrice: number | string | null;
  isFree: boolean;
  thumbnailUrl: string | null;
  demoUrl: string | null;
  averageRating: number | string;   // DECIMAL — may be string
  totalReviews: number;
  purchased: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  // includes
  instructor?: {
    id: string;
    userId: string;
    bio: string | null;
    experience: number;
    averageRating: number | string;
    approved: boolean;
    user?: { id: string; name: string; avatarUrl: string | null };
  };
  categories?: { id: string; name: string; slug: string }[];
  priceTier?: { id: number; label: string; price: number | string };
  benefits?: { id: string; benefit: string; displayOrder: number }[];
  prerequisites?: { id: string; prerequisite: string; displayOrder: number }[];
  lessons?: { id: string; title: string; videoUrl: string | null; videoSection: string | null; videoLength: number | null; isFreePreview: boolean; orderIndex: number }[];
  // computed (from getAll)
  finalPrice?: number;
  activePromotion?: { id: string; name: string; discountPercent: number | string; endsAt: string } | null;
}

export interface Category {
  id: string;
  name: string;
  slug?: string;
  description?: string | null;
  iconUrl: string | null;
  parentId: string | null;
  children?: Category[];
}

export interface Instructor {
  id: string;
  userId: string;
  bio: string | null;
  experience: number;
  averageRating: number | string;
  approved: boolean;
  user?: { id: string; name: string; avatarUrl: string | null };
}

export const courseApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getCourses: b.query<ApiRes<{ courses: Course[]; total: number; page: number; limit: number; totalPages: number }>, { search?: string; categoryId?: string; page?: number; limit?: number } | void>({
      query: (params) => {
        const p = params || {};
        const qs = new URLSearchParams();
        if (p.search) qs.set('search', p.search);
        if (p.categoryId) qs.set('categoryId', p.categoryId);
        if (p.page) qs.set('page', String(p.page));
        if (p.limit) qs.set('limit', String(p.limit));
        return `/courses?${qs.toString()}`;
      },
      providesTags: ['Course'],
    }),
    getCourseById: b.query<ApiRes<Course>, string>({
      query: (id) => `/courses/${id}`,
      providesTags: ['Course'],
    }),
    getMyCourses: b.query<ApiRes<Course[]>, void>({
      query: () => '/courses/purchased',
      providesTags: ['Course'],
    }),
    getCategories: b.query<ApiRes<Category[]>, void>({
      query: () => '/categories',
      providesTags: ['Category'],
    }),
    getCategoryTree: b.query<ApiRes<Category[]>, void>({
      query: () => '/categories/tree',
      providesTags: ['Category'],
    }),
    getCoursePrice: b.query<ApiRes<{ originalPrice: number; finalPrice: number; discount: number }>, string>({
      query: (courseId) => `/promotions/course/${courseId}/price`,
    }),
    getInstructors: b.query<ApiRes<Instructor[]>, void>({
      query: () => '/instructors',
    }),
  }),
});

export const {
  useGetCoursesQuery, useGetCourseByIdQuery, useGetMyCoursesQuery,
  useGetCategoriesQuery, useGetCategoryTreeQuery, useGetCoursePriceQuery,
  useGetInstructorsQuery,
} = courseApi;
