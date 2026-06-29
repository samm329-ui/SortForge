import { z } from "zod";

// ── File Category ──────────────────────────────────────────────
export const FileCategorySchema = z.enum([
  "video",
  "audio",
  "image",
  "document",
  "archive",
  "other",
]);
export type FileCategory = z.infer<typeof FileCategorySchema>;

// ── Category Folder Names ──────────────────────────────────────
export const CATEGORY_FOLDER_NAMES: Record<FileCategory, string> = {
  video: "Videos",
  audio: "Audio",
  image: "Images",
  document: "Documents",
  archive: "Archives",
  other: "Other",
};

// ── File Node ──────────────────────────────────────────────────
export const FileNodeSchema = z.object({
  id: z.string(),
  name: z.string(),
  extension: z.string(),
  absolutePath: z.string(),
  relativePath: z.string(),
  category: FileCategorySchema,
  size: z.number(),
  createdAt: z.string().optional(),
  modifiedAt: z.string().optional(),
  status: z.enum(["pending", "moving", "done", "skipped", "error"]),
});
export type FileNode = z.infer<typeof FileNodeSchema>;

// ── Folder Node ────────────────────────────────────────────────
export const FolderNodeSchema: z.ZodType<FolderNode> = z.lazy(() =>
  z.object({
    id: z.string(),
    name: z.string(),
    relativePath: z.string(),
    children: z.array(z.union([FolderNodeSchema, FileNodeSchema])),
    status: z.enum(["pending", "creating", "created", "error"]),
  })
);
export interface FolderNode {
  id: string;
  name: string;
  relativePath: string;
  children: Array<FolderNode | FileNode>;
  status: "pending" | "creating" | "created" | "error";
}

// ── Organize Operation ─────────────────────────────────────────
export const OrganizeOperationSchema = z.object({
  id: z.string(),
  type: z.enum(["create-folder", "move-file", "rename-file", "skip-file"]),
  sourcePath: z.string().optional(),
  targetPath: z.string().optional(),
  status: z.enum(["pending", "running", "done", "error"]),
  message: z.string().optional(),
});
export type OrganizeOperation = z.infer<typeof OrganizeOperationSchema>;

// ── Organizer Event ────────────────────────────────────────────
export const OrganizerEventSchema = z.object({
  type: z.enum([
    "job-started",
    "folder-created",
    "file-classified",
    "file-move-started",
    "file-move-completed",
    "file-skipped",
    "duplicate-resolved",
    "job-completed",
    "job-failed",
  ]),
  jobId: z.string(),
  timestamp: z.number(),
  payload: z.record(z.string(), z.unknown()),
});
export type OrganizerEvent = z.infer<typeof OrganizerEventSchema>;

// ── Scan Result ────────────────────────────────────────────────
export const ScanResultSchema = z.object({
  folderPath: z.string(),
  files: z.array(FileNodeSchema),
  categorySummary: z.record(z.string(), z.number()),
  totalFiles: z.number(),
});
export type ScanResult = z.infer<typeof ScanResultSchema>;

// ── Organize Request / Response ────────────────────────────────
export const OrganizeRequestSchema = z.object({
  folderPath: z.string(),
});
export type OrganizeRequest = z.infer<typeof OrganizeRequestSchema>;

export const ScanRequestSchema = z.object({
  folderPath: z.string(),
});
export type ScanRequest = z.infer<typeof ScanRequestSchema>;

// ── Job Status ─────────────────────────────────────────────────
export const JobStatusSchema = z.enum([
  "idle",
  "scanning",
  "organizing",
  "completed",
  "failed",
]);
export type JobStatus = z.infer<typeof JobStatusSchema>;

export const JobResultSchema = z.object({
  jobId: z.string(),
  status: JobStatusSchema,
  filesOrganized: z.number(),
  foldersCreated: z.number(),
  filesSkipped: z.number(),
  duplicatesResolved: z.number(),
  errors: z.array(z.string()),
  duration: z.number(),
});
export type JobResult = z.infer<typeof JobResultSchema>;
