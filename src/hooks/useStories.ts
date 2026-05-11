import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/utils/api';

export function useStories() {
  return useQuery({
    queryKey: ['campus-stories'],
    queryFn: async () => {
      const { data } = await api.get('/story');
      return data.data; // Array of user groups with their stories
    },
  });
}

export function useCreateStory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (storyData: { mediaUrl: string; mediaType: string; caption?: string; type?: string }) => {
      const { data } = await api.post('/story', storyData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campus-stories'] });
    },
  });
}

export function useReactToStory() {
  return useMutation({
    mutationFn: async ({ storyId, emoji }: { storyId: string; emoji: string }) => {
      await api.post(`/story/${storyId}/react`, { emoji });
    },
  });
}

export function useViewStory() {
  return useMutation({
    mutationFn: async (storyId: string) => {
      await api.post(`/story/${storyId}/view`);
    },
  });
}
