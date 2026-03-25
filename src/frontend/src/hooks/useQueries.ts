import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ExternalBlob } from "../backend";
import type {
  CommunityPost,
  DashboardSummary,
  FileMetaData,
  UserProfile,
} from "../backend.d";
import { useActor } from "./useActor";

export function useGetOwnProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery<UserProfile | null>({
    queryKey: ["ownProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      const profile = await actor.getOwnProfile();
      return profile.name === "" ? null : profile;
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useUpdateProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      await actor.updateProfile(profile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownProfile"] });
      qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
    },
  });
}

export function useGetDashboardSummary() {
  const { actor, isFetching } = useActor();
  return useQuery<DashboardSummary>({
    queryKey: ["dashboardSummary"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getDashboardSummary();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetFiles() {
  const { actor, isFetching } = useActor();
  return useQuery<FileMetaData[]>({
    queryKey: ["files"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getFiles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddFile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      blob,
      fileName,
      fileType,
    }: {
      blob: ExternalBlob;
      fileName: string;
      fileType: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      await actor.addFileMetaData(blob, fileName, fileType);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["files"] });
      qc.invalidateQueries({ queryKey: ["ownProfile"] });
      qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
    },
  });
}

export function useDeleteFile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (blobId: ExternalBlob) => {
      if (!actor) throw new Error("Actor not available");
      await actor.deleteFileMetaData(blobId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["files"] });
      qc.invalidateQueries({ queryKey: ["ownProfile"] });
      qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
    },
  });
}

export function useGetAllPosts() {
  const { actor, isFetching } = useActor();
  return useQuery<CommunityPost[]>({
    queryKey: ["posts"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      const posts = await actor.getAllPosts();
      return [...posts].sort((a, b) => Number(b.timestamp - a.timestamp));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreatePost() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      text,
      blobId,
      postId,
    }: {
      text: string;
      blobId: ExternalBlob | null;
      postId: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      await actor.createPost(text, blobId, postId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["posts"] });
      qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
    },
  });
}

export function useToggleLike() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (postId: string) => {
      if (!actor) throw new Error("Actor not available");
      await actor.toggleLike(postId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      postId,
      commentId,
      authorName,
      text,
    }: {
      postId: string;
      commentId: string;
      authorName: string;
      text: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      await actor.addComment(postId, commentId, authorName, text);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}
