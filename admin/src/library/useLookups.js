import { useQuery } from '@tanstack/react-query';
import { libraryService } from '../services/libraryService.js';
import { pickText } from '../auth/permissions.js';

/** Small option lists for selects (first 100 active items). */
export function useOptions(resource, { params = {}, label = (x) => pickText(x.translations), enabled = true } = {}) {
  const q = useQuery({
    queryKey: ['lookup', resource, params],
    queryFn: () => libraryService.list(resource, { pageSize: 100, ...params }),
    enabled,
    staleTime: 60_000,
  });
  return { options: (q.data?.items || []).map((x) => ({ value: x.id, label: label(x), item: x })), isLoading: q.isLoading };
}
