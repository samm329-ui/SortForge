import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import { OrganizationPlan, PlanOperation } from "./planner";
import { resolveDuplicate } from "../utils/name-utils";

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

export type EventListener = (event: OrganizerEvent) => void;

export interface ExecuteResult {
  jobId: string;
  filesOrganized: number;
  foldersCreated: number;
  filesSkipped: number;
  duplicatesResolved: number;
  errors: string[];
  duration: number;
}

/**
 * Execute an organization plan: create folders, move files, emit events.
 */
export async function executePlan(
  plan: OrganizationPlan,
  onEvent: EventListener
): Promise<ExecuteResult> {
  const jobId = crypto.randomUUID();
  const startTime = Date.now();
  let filesOrganized = 0;
  let foldersCreated = 0;
  let filesSkipped = 0;
  let duplicatesResolved = 0;
  const errors: string[] = [];

  const emit = (event: OrganizerEvent) => onEvent(event);

  emit({
    type: "job-started",
    jobId,
    timestamp: Date.now(),
    payload: { folderPath: plan.folderPath, totalOperations: plan.operations.length },
  });

  // Phase 1: Create folders
  for (const op of plan.operations) {
    if (op.type !== "create-folder") continue;
    if (!op.targetPath) continue;

    op.status = "running";
    try {
      fs.mkdirSync(op.targetPath, { recursive: true });
      op.status = "done";
      foldersCreated++;
      emit({
        type: "folder-created",
        jobId,
        timestamp: Date.now(),
        payload: { path: op.targetPath, folderName: path.basename(op.targetPath) },
      });
    } catch (err) {
      op.status = "error";
      const msg = `Failed to create folder ${op.targetPath}: ${err}`;
      op.message = msg;
      errors.push(msg);
      emit({
        type: "job-failed",
        jobId,
        timestamp: Date.now(),
        payload: { error: msg },
      });
    }
  }

  // Phase 2: Move files
  for (const op of plan.operations) {
    if (op.type !== "move-file") continue;
    if (!op.sourcePath || !op.targetPath) continue;

    op.status = "running";
    emit({
      type: "file-move-started",
      jobId,
      timestamp: Date.now(),
      payload: { sourcePath: op.sourcePath, targetPath: op.targetPath },
    });

    try {
      // Ensure target directory exists
      const targetDir = path.dirname(op.targetPath);
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }

      // Resolve duplicates
      let finalTarget = op.targetPath;
      if (fs.existsSync(finalTarget)) {
        finalTarget = resolveDuplicate(op.targetPath);
        duplicatesResolved++;
        emit({
          type: "duplicate-resolved",
          jobId,
          timestamp: Date.now(),
          payload: {
            originalPath: op.targetPath,
            resolvedPath: finalTarget,
            fileName: path.basename(op.sourcePath),
          },
        });
      }

      // Move the file
      fs.renameSync(op.sourcePath, finalTarget);
      op.targetPath = finalTarget;
      op.status = "done";
      filesOrganized++;
      emit({
        type: "file-move-completed",
        jobId,
        timestamp: Date.now(),
        payload: {
          sourcePath: op.sourcePath,
          targetPath: finalTarget,
          fileName: path.basename(op.sourcePath),
        },
      });
    } catch (err) {
      op.status = "error";
      const msg = `Failed to move ${op.sourcePath} to ${op.targetPath}: ${err}`;
      op.message = msg;
      errors.push(msg);
      emit({
        type: "job-failed",
        jobId,
        timestamp: Date.now(),
        payload: { error: msg, sourcePath: op.sourcePath },
      });
    }
  }

  // Phase 3: Handle skips
  for (const op of plan.operations) {
    if (op.type !== "skip-file") continue;
    op.status = "done";
    filesSkipped++;
    emit({
      type: "file-skipped",
      jobId,
      timestamp: Date.now(),
      payload: { sourcePath: op.sourcePath, reason: op.message },
    });
  }

  const duration = Date.now() - startTime;
  emit({
    type: "job-completed",
    jobId,
    timestamp: Date.now(),
    payload: {
      filesOrganized,
      foldersCreated,
      filesSkipped,
      duplicatesResolved,
      duration,
      errors: errors.length,
    },
  });

  return {
    jobId,
    filesOrganized,
    foldersCreated,
    filesSkipped,
    duplicatesResolved,
    errors,
    duration,
  };
}
