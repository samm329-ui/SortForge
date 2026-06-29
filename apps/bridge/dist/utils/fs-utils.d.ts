/**
 * Check if a path exists.
 */
export declare function pathExists(filePath: string): boolean;
/**
 * Check if a path is a directory.
 */
export declare function isDirectory(dirPath: string): boolean;
/**
 * Check if a path is a file.
 */
export declare function isFile(filePath: string): boolean;
/**
 * Create a directory recursively.
 */
export declare function ensureDir(dirPath: string): void;
/**
 * Move a file from source to target.
 */
export declare function moveFile(source: string, target: string): void;
/**
 * Get file size in bytes.
 */
export declare function getFileSize(filePath: string): number;
/**
 * Get file timestamps.
 */
export declare function getFileTimestamps(filePath: string): {
    created: string;
    modified: string;
};
//# sourceMappingURL=fs-utils.d.ts.map