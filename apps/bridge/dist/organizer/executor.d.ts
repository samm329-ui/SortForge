import { OrganizationPlan } from "./planner";
export interface OrganizerEvent {
    type: "job-started" | "folder-created" | "file-move-started" | "file-move-completed" | "file-skipped" | "duplicate-resolved" | "job-completed" | "job-failed";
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
export declare function executePlan(plan: OrganizationPlan, onEvent: EventListener): Promise<ExecuteResult>;
//# sourceMappingURL=executor.d.ts.map