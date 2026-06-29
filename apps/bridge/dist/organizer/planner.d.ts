import { ScannedFile } from "../scanner/walk";
export interface PlanOperation {
    id: string;
    type: "create-folder" | "move-file" | "skip-file";
    sourcePath?: string;
    targetPath?: string;
    status: "pending" | "running" | "done" | "error";
    message?: string;
}
export interface OrganizationPlan {
    folderPath: string;
    operations: PlanOperation[];
    foldersToCreate: string[];
    filesToMove: {
        file: ScannedFile;
        targetPath: string;
    }[];
    filesToSkip: {
        file: ScannedFile;
        reason: string;
    }[];
}
export declare function buildPlan(scanResult: {
    folderPath: string;
    files: ScannedFile[];
}): OrganizationPlan;
//# sourceMappingURL=planner.d.ts.map