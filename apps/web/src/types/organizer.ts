export type FileCategory = "video" | "audio" | "image" | "document" | "archive" | "other";

export interface FileNode {
  id: string;
  name: string;
  extension: string;
  absolutePath: string;
  relativePath: string;
  category: FileCategory;
  size: number;
  createdAt?: string;
  modifiedAt?: string;
  status: "pending" | "moving" | "done" | "skipped" | "error";
}

export interface FolderNode {
  id: string;
  name: string;
  relativePath: string;
  children: Array<FolderNode | FileNode>;
  status: "pending" | "creating" | "created" | "error";
}

export interface OrganizerEvent {
  type:
    | "job-started"
    | "folder-created"
    | "file-move-started"
    | "file-move-completed"
    | "file-skipped"
    | "duplicate-resolved"
    | "job-completed"
    | "job-failed";
  jobId: string;
  timestamp: number;
  payload: Record<string, unknown>;
}

export interface ScanResult {
  folderPath: string;
  files: FileNode[];
  categorySummary: Record<string, number>;
  totalFiles: number;
}

export type JobStatus = "idle" | "scanning" | "organizing" | "completed" | "failed";

export interface JobResult {
  jobId: string;
  status: JobStatus;
  filesOrganized: number;
  foldersCreated: number;
  filesSkipped: number;
  duplicatesResolved: number;
  errors: string[];
  duration: number;
}

export const CATEGORY_FOLDER_NAMES: Record<FileCategory, string> = {
  video: "Videos",
  audio: "Audio",
  image: "Images",
  document: "Documents",
  archive: "Archives",
  other: "Other",
};
