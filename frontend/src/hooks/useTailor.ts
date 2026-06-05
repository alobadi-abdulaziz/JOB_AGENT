"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { tailorApi } from "@/lib/api";
import { useTailorStore } from "@/stores/tailorStore";
import type { Job } from "@/types";

export function useAnalyzeJob() {
  const setCurrentJobId = useTailorStore((s) => s.setCurrentJobId);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: tailorApi.analyze,
    onSuccess: (data) => {
      setCurrentJobId(data.job_id);
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });
}

export function useJobStatus(jobId: string | null, enabled = true) {
  return useQuery({
    queryKey: ["job", jobId],
    queryFn: () => tailorApi.getStatus(jobId!),
    enabled: !!jobId && enabled,
    refetchInterval: (query) => {
      const data = query.state.data as Job | undefined;
      if (!data) return 3000;
      const terminal: Job["status"][] = ["completed", "failed", "analyzed"];
      return terminal.includes(data.status) ? false : 3000;
    },
    staleTime: 0,
  });
}

export function useGenerateCV() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: tailorApi.generate,
    onSuccess: (job) => {
      queryClient.setQueryData(["job", job.id], job);
    },
  });
}

export function useJobEdits(jobId: string | null) {
  return useQuery({
    queryKey: ["edits", jobId],
    queryFn: () => tailorApi.getEdits(jobId!),
    enabled: !!jobId,
  });
}

export function useHistory(page = 1) {
  return useQuery({
    queryKey: ["history", page],
    queryFn: () => tailorApi.getHistory(page),
  });
}
