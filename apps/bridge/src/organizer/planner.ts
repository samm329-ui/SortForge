import * as fs from "fs";
import * as path from "path";
import { ScannedFile } from "../scanner/walk";
import { CATEGORY_FOLDER_NAMES, FileCategory } from "../scanner/classify";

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
  filesToMove: { file: ScannedFile; targetPath: string }[];
  filesToSkip: { file: ScannedFile; reason: string }[];
}

export function buildPlan(scanResult: { folderPath: string; files: ScannedFile[] }): OrganizationPlan {
  const { folderPath, files } = scanResult;
  const operations: PlanOperation[] = [];
  const foldersToCreate: string[] = [];
  const filesToMove: { file: ScannedFile; targetPath: string }[] = [];
  const filesToSkip: { file: ScannedFile; reason: string }[] = [];

  const neededCategories = new Set<FileCategory>();
  for (const file of files) {
    neededCategories.add(file.category);
  }

  for (const category of neededCategories) {
    const folderName = CATEGORY_FOLDER_NAMES[category];
    const folderPath_target = path.join(folderPath, folderName);

    if (!fs.existsSync(folderPath_target)) {
      foldersToCreate.push(folderPath_target);
      operations.push({
        id: `create-folder-${category}`,
        type: "create-folder",
        targetPath: folderPath_target,
        status: "pending",
        message: `Create ${folderName} folder`,
      });
    }
  }

  for (const file of files) {
    const folderName = CATEGORY_FOLDER_NAMES[file.category];
    const targetDir = path.join(folderPath, folderName);
    const targetPath = path.join(targetDir, file.name);

    if (path.dirname(file.absolutePath) === targetDir) {
      filesToSkip.push({ file, reason: "Already in correct folder" });
      operations.push({
        id: `skip-${file.id}`,
        type: "skip-file",
        sourcePath: file.absolutePath,
        status: "pending",
        message: `Skip ${file.name} (already in ${folderName})`,
      });
      continue;
    }

    filesToMove.push({ file, targetPath });
    operations.push({
      id: `move-${file.id}`,
      type: "move-file",
      sourcePath: file.absolutePath,
      targetPath,
      status: "pending",
      message: `Move ${file.name} to ${folderName}`,
    });
  }

  return {
    folderPath,
    operations,
    foldersToCreate,
    filesToMove,
    filesToSkip,
  };
}
