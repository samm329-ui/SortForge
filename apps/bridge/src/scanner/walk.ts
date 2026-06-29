import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import { classifyFile, FileCategory } from "./classify";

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
export function scanFolder(folderPath: string): ScanResult {
  const files: ScannedFile[] = [];
  const categorySummary: Record<string, number> = {};

  walkDir(folderPath, folderPath, files, categorySummary);

  return {
    folderPath,
    files,
    categorySummary,
    totalFiles: files.length,
  };
}

function walkDir(
  currentDir: string,
  basePath: string,
  files: ScannedFile[],
  categorySummary: Record<string, number>
): void {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);

    // Skip .sortforge metadata folder
    if (entry.isDirectory() && entry.name === ".sortforge") {
      continue;
    }

    if (entry.isDirectory()) {
      walkDir(fullPath, basePath, files, categorySummary);
    } else if (entry.isFile()) {
      const stat = fs.statSync(fullPath);
      const ext = path.extname(entry.name).toLowerCase();
      const category = classifyFile(entry.name);

      const file: ScannedFile = {
        id: crypto.randomUUID(),
        name: entry.name,
        extension: ext,
        absolutePath: fullPath,
        relativePath: path.relative(basePath, fullPath),
        category,
        size: stat.size,
        createdAt: stat.birthtime.toISOString(),
        modifiedAt: stat.mtime.toISOString(),
        status: "pending",
      };

      files.push(file);
      categorySummary[category] = (categorySummary[category] || 0) + 1;
    }
  }
}
