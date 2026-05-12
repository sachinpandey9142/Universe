import { useMutation, useQueryClient } from '@tanstack/react-query';
import { httpClient } from '@/lib/api/http';

export interface CreatePostData {
  caption: string;
  type: 'Hostel Review' | 'Food Review' | 'Rental Recommendation' | 'Event Post' | 'Scam Alert' | 'General Social Post';
  media?: string[];
  tags?: string[];
  priceLabel?: string;
  locationName?: string;
  latitude?: number;
  longitude?: number;
  city?: string;
  state?: string;
}

export interface CreateCommentData {
  postId: string;
  body: string;
}

export interface UploadMediaResponse {
  url: string;
  publicId: string;
}

/**
 * Hook to create a new post
 */
export const useCreatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreatePostData) => {
      const response = await httpClient.post('/feed/create-post', data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate feed queries to refetch
      queryClient.invalidateQueries({ queryKey: ['exploreFeed'] });
    },
  });
};

/**
 * Hook to create a comment on a post
 */
export const useCreateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCommentData) => {
      const response = await httpClient.post('/feed/create-comment', data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Invalidate feed and post queries
      queryClient.invalidateQueries({ queryKey: ['exploreFeed'] });
      queryClient.invalidateQueries({ queryKey: ['post', variables.postId] });
    },
  });
};

/**
 * Hook to upload media to Cloudinary
 */
export const useUploadMedia = () => {
  return useMutation({
    mutationFn: async (file: FormData) => {
      const response = await httpClient.post<UploadMediaResponse>('/upload/media', file, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
  });
};

/**
 * Hook to like/hype a post
 */
export const useHypePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      const response = await httpClient.post(`/feed/${postId}/hype`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exploreFeed'] });
    },
  });
};

/**
 * Hook to save/bookmark a post
 */
export const useSavePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      const response = await httpClient.post(`/feed/${postId}/save`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedPosts'] });
    },
  });
};
