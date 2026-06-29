export type FileCategory = "video" | "audio" | "image" | "document" | "archive" | "other";
export declare const CATEGORY_MAP: Record<string, FileCategory>;
export declare const CATEGORY_FOLDER_NAMES: Record<FileCategory, string>;
/**
 * Classify a file by its extension.
 * Returns the FileCategory for the given filename.
 */
export declare function classifyFile(fileName: string): FileCategory;
/**
 * Get the destination folder path for a given category.
 */
export declare function getDestinationFolder(basePath: string, category: FileCategory): string;
//# sourceMappingURL=classify.d.ts.map