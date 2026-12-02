import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/api/client';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (count, error) => {
        // 4xx hatalarında tekrar deneme
        if (error instanceof ApiError && error.status && error.status < 500) return false;
        return count < 2;
      },
    },
  },
});
