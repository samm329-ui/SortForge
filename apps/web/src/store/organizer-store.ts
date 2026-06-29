import { create } from "zustand";
import type { FileNode, OrganizerEvent, JobStatus, ScanResult } from "@/types/organizer";

export interface OrganizerState {
  folderPath: string;
  setFolderPath: (path: string) => void;

  connected: boolean;
  setConnected: (v: boolean) => void;

  scanResult: ScanResult | null;
  setScanResult: (r: ScanResult | null) => void;

  jobStatus: JobStatus;
  setJobStatus: (s: JobStatus) => void;

  jobId: string | null;
  setJobId: (id: string | null) => void;

  events: OrganizerEvent[];
  addEvent: (e: OrganizerEvent) => void;
  clearEvents: () => void;

  tree: Map<string, FileNode>;
  updateFileStatus: (fileId: string, status: FileNode["status"]) => void;
  resetTree: () => void;

  error: string | null;
  setError: (msg: string | null) => void;

  duration: number;
  setDuration: (ms: number) => void;
}

export const useOrganizerStore = create<OrganizerState>((set) => ({
  folderPath: "",
  setFolderPath: (path) => set({ folderPath: path }),

  connected: false,
  setConnected: (v) => set({ connected: v }),

  scanResult: null,
  setScanResult: (r) => set({ scanResult: r }),

  jobStatus: "idle",
  setJobStatus: (s) => set({ jobStatus: s }),

  jobId: null,
  setJobId: (id) => set({ jobId: id }),

  events: [],
  addEvent: (e) =>
    set((state) => ({
      events: [...state.events, e],
    })),
  clearEvents: () => set({ events: [] }),

  tree: new Map(),
  updateFileStatus: (fileId, status) =>
    set((state) => {
      const next = new Map(state.tree);
      const file = next.get(fileId);
      if (file) {
        next.set(fileId, { ...file, status });
      }
      return { tree: next };
    }),
  resetTree: () => set({ tree: new Map() }),

  error: null,
  setError: (msg) => set({ error: msg }),

  duration: 0,
  setDuration: (ms) => set({ duration: ms }),
}));
