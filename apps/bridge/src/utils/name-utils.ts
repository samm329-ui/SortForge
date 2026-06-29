import * as path from "path";
import { pathExists } from "./fs-utils";

/**
 * Resolve duplicate filename by appending (1), (2), etc.
 */
export function resolveDuplicate(targetPath: string): string {
  if (!pathExists(targetPath)) return targetPath;

  const dir = path.dirname(targetPath);
  const ext = path.extname(targetPath);
  const base = path.basename(targetPath, ext);

  let index = 1;
  let candidate = "";
  do {
    candidate = path.join(dir, `${base} (${index})${ext}`);
    index += 1;
  } while (pathExists(candidate));

  return candidate;
}
