/**
 * Check if target path is inside the base folder.
 * Prevents path traversal attacks.
 */
export declare function isInsideBase(base: string, target: string): boolean;
/**
 * Get relative path from base to target.
 */
export declare function getRelativePath(base: string, target: string): string;
/**
 * Get file extension (lowercase, with dot).
 */
export declare function getExtension(fileName: string): string;
/**
 * Get file name without extension.
 */
export declare function getBaseName(fileName: string): string;
//# sourceMappingURL=path-utils.d.ts.map