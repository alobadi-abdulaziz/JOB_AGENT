"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { profileApi } from "@/lib/api";

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: profileApi.get,
    retry: (failureCount, error: any) => {
      // Don't retry 404 (no profile yet)
      if (error?.response?.status === 404) return false;
      return failureCount < 2;
    },
  });
}

export function useUploadCV() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: profileApi.upload,
    onSuccess: (profile) => {
      queryClient.setQueryData(["profile"], profile);
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: profileApi.update,
    onSuccess: (profile) => {
      queryClient.setQueryData(["profile"], profile);
    },
  });
}

export function useDeleteProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: profileApi.delete,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["profile"] });
    },
  });
}
