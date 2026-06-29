import * as fs from "fs";
import * as path from "path";

/**
 * Check if a path exists.
 */
export function pathExists(filePath: string): boolean {
  return fs.existsSync(filePath);
}

/**
 * Check if a path is a directory.
 */
export function isDirectory(dirPath: string): boolean {
  try {
    return fs.statSync(dirPath).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Check if a path is a file.
 */
export function isFile(filePath: string): boolean {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

/**
 * Create a directory recursively.
 */
export function ensureDir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

/**
 * Move a file from source to target.
 */
export function moveFile(source: string, target: string): void {
  fs.renameSync(source, target);
}

/**
 * Get file size in bytes.
 */
export function getFileSize(filePath: string): number {
  try {
    return fs.statSync(filePath).size;
  } catch {
    return 0;
  }
}

/**
 * Get file timestamps.
 */
export function getFileTimestamps(filePath: string): { created: string; modified: string } {
  try {
    const stat = fs.statSync(filePath);
    return {
      created: stat.birthtime.toISOString(),
      modified: stat.mtime.toISOString(),
    };
  } catch {
    return { created: "", modified: "" };
  }
}
