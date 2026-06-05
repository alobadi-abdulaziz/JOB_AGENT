import { create } from "zustand";
import type { EditLog, Job } from "@/types";

interface TailorStore {
  // Current job being processed
  currentJobId: string | null;
  currentJob: Job | null;
  editLogs: EditLog[];

  // Job description draft
  jobDescriptionDraft: string;

  // UI state
  isPolling: boolean;

  // Actions
  setCurrentJobId: (id: string | null) => void;
  setCurrentJob: (job: Job | null) => void;
  setEditLogs: (logs: EditLog[]) => void;
  setJobDescriptionDraft: (text: string) => void;
  setIsPolling: (polling: boolean) => void;
  reset: () => void;
}

const initialState = {
  currentJobId: null,
  currentJob: null,
  editLogs: [],
  jobDescriptionDraft: "",
  isPolling: false,
};

export const useTailorStore = create<TailorStore>((set) => ({
  ...initialState,

  setCurrentJobId: (id) => set({ currentJobId: id }),
  setCurrentJob: (job) => set({ currentJob: job }),
  setEditLogs: (logs) => set({ editLogs: logs }),
  setJobDescriptionDraft: (text) => set({ jobDescriptionDraft: text }),
  setIsPolling: (polling) => set({ isPolling: polling }),
  reset: () => set(initialState),
}));
