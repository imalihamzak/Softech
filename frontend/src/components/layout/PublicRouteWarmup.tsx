import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  fetchBlogCategories,
  fetchBlogs,
  fetchJobPositions,
  fetchOpenPositions,
  fetchProjects,
  fetchServices,
  fetchSettings,
  fetchTeamByLevel,
} from '../../lib/api';

type IdleWindow = Window & {
  requestIdleCallback?: (callback: () => void) => number;
  cancelIdleCallback?: (id: number) => void;
};

const warmQueries = [
  { queryKey: ['settings'], queryFn: fetchSettings },
  { queryKey: ['services'], queryFn: fetchServices },
  { queryKey: ['projects', '1', ''], queryFn: () => fetchProjects({ page: '1' }) },
  { queryKey: ['blogs', '1', ''], queryFn: () => fetchBlogs({ page: '1' }) },
  { queryKey: ['blog-categories'], queryFn: fetchBlogCategories },
  { queryKey: ['team-by-level'], queryFn: fetchTeamByLevel },
  { queryKey: ['job-positions'], queryFn: fetchJobPositions },
  { queryKey: ['open-positions'], queryFn: fetchOpenPositions },
];

export default function PublicRouteWarmup() {
  const queryClient = useQueryClient();

  useEffect(() => {
    let cancelled = false;
    const idleWindow = window as IdleWindow;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const warmRoutes = () => {
      if (cancelled) return;

      warmQueries.forEach((query) => {
        void queryClient.prefetchQuery(query).catch(() => undefined);
      });
    };

    if (typeof idleWindow.requestIdleCallback === 'function') {
      idleId = idleWindow.requestIdleCallback(warmRoutes);
    } else {
      timeoutId = window.setTimeout(warmRoutes, 150);
    }

    return () => {
      cancelled = true;

      if (idleId !== undefined && typeof idleWindow.cancelIdleCallback === 'function') {
        idleWindow.cancelIdleCallback(idleId);
      }

      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [queryClient]);

  return null;
}
