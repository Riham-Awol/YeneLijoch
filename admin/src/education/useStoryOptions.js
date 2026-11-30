import { useQuery } from '@tanstack/react-query';
import { storiesService } from '../services/storiesService.js';
import { pickText } from '../auth/permissions.js';

/** Stories to link an activity or word to (first 100). */
export function useStoryOptions() {
  const q = useQuery({ queryKey: ['lookup', 'stories'], queryFn: () => storiesService.list({ pageSize: 100 }), staleTime: 60_000 });
  return { options: (q.data?.items || []).map((s) => ({ value: s.id, label: pickText(s.translations, 'title') })), isLoading: q.isLoading };
}
