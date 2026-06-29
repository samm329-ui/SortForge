import { FileCategory } from "./classify";
export interface ScannedFile {
    id: string;
    name: string;
    extension: string;
    absolutePath: string;
    relativePath: string;
    category: FileCategory;
    size: number;
    createdAt: string;
    modifiedAt: string;
    status: "pending" | "moving" | "done" | "skipped" | "error";
}
export interface ScanResult {
    folderPath: string;
    files: ScannedFile[];
    categorySummary: Record<string, number>;
    totalFiles: number;
}
/**
 * Recursively scan a folder and classify all files.
 */
export declare function scanFolder(folderPath: string): ScanResult;
//# sourceMappingURL=walk.d.ts.map