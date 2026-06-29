import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { resolveDuplicate } from "../utils/name-utils";

function createTmpDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "sortforge-dup-test-"));
}

function cleanupDir(dir: string): void {
  fs.rmSync(dir, { recursive: true, force: true });
}

describe("resolveDuplicate", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = createTmpDir();
  });

  afterEach(() => {
    cleanupDir(tmpDir);
  });

  it("returns original path when no conflict exists", () => {
    const target = path.join(tmpDir, "clip.mp4");
    const result = resolveDuplicate(target);
    expect(result).toBe(target);
  });

  it("appends (1) when one file exists", () => {
    const target = path.join(tmpDir, "clip.mp4");
    fs.writeFileSync(target, "existing data");

    const result = resolveDuplicate(target);
    expect(result).toBe(path.join(tmpDir, "clip (1).mp4"));
  });

  it("appends (2) when (1) also exists", () => {
    const target = path.join(tmpDir, "clip.mp4");
    fs.writeFileSync(target, "existing data");
    fs.writeFileSync(path.join(tmpDir, "clip (1).mp4"), "more data");

    const result = resolveDuplicate(target);
    expect(result).toBe(path.join(tmpDir, "clip (2).mp4"));
  });

  it("skips existing numbered files", () => {
    const target = path.join(tmpDir, "clip.mp4");
    fs.writeFileSync(target, "existing data");
    fs.writeFileSync(path.join(tmpDir, "clip (1).mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "clip (2).mp4"), "data");

    const result = resolveDuplicate(target);
    expect(result).toBe(path.join(tmpDir, "clip (3).mp4"));
  });

  it("works with files that have no extension", () => {
    const target = path.join(tmpDir, "Makefile");
    fs.writeFileSync(target, "existing data");

    const result = resolveDuplicate(target);
    expect(result).toBe(path.join(tmpDir, "Makefile (1)"));
  });

  it("works with double extensions like .tar.gz", () => {
    const target = path.join(tmpDir, "backup.tar.gz");
    fs.writeFileSync(target, "existing data");

    const result = resolveDuplicate(target);
    // path.extname returns .gz, so the (1) is inserted before .gz
    expect(result).toBe(path.join(tmpDir, "backup.tar (1).gz"));
  });

  it("preserves directory path", () => {
    const subdir = path.join(tmpDir, "sub");
    fs.mkdirSync(subdir);
    const target = path.join(subdir, "clip.mp4");
    fs.writeFileSync(target, "data");

    const result = resolveDuplicate(target);
    expect(result).toBe(path.join(subdir, "clip (1).mp4"));
    expect(result).toContain("sub");
  });

  it("handles many duplicates", () => {
    const target = path.join(tmpDir, "clip.mp4");
    fs.writeFileSync(target, "data");
    for (let i = 1; i <= 10; i++) {
      fs.writeFileSync(path.join(tmpDir, `clip (${i}).mp4`), "data");
    }

    const result = resolveDuplicate(target);
    expect(result).toBe(path.join(tmpDir, "clip (11).mp4"));
  });
});
