import * as path from "path";

/**
 * Check if target path is inside the base folder.
 * Prevents path traversal attacks.
 */
export function isInsideBase(base: string, target: string): boolean {
  const normalizedBase = path.resolve(base);
  const normalizedTarget = path.resolve(target);
  return normalizedTarget.startsWith(normalizedBase + path.sep) || normalizedTarget === normalizedBase;
}

/**
 * Get relative path from base to target.
 */
export function getRelativePath(base: string, target: string): string {
  const normalizedBase = path.resolve(base);
  const normalizedTarget = path.resolve(target);
  return path.relative(normalizedBase, normalizedTarget);
}

/**
 * Get file extension (lowercase, with dot).
 */
export function getExtension(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  return ext;
}

/**
 * Get file name without extension.
 */
export function getBaseName(fileName: string): string {
  return path.basename(fileName, path.extname(fileName));
}
