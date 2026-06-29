import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { scanFolder } from "./walk";

function createTmpDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "sortforge-test-"));
}

function cleanupDir(dir: string): void {
  fs.rmSync(dir, { recursive: true, force: true });
}

describe("scanFolder", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = createTmpDir();
  });

  afterEach(() => {
    cleanupDir(tmpDir);
  });

  it("returns empty array for empty folder", () => {
    const result = scanFolder(tmpDir);
    expect(result.files).toHaveLength(0);
    expect(result.totalFiles).toBe(0);
  });

  it("scans files in root directory", () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "video data");
    fs.writeFileSync(path.join(tmpDir, "song.mp3"), "audio data");
    fs.writeFileSync(path.join(tmpDir, "photo.png"), "image data");

    const result = scanFolder(tmpDir);
    expect(result.files).toHaveLength(3);
    expect(result.totalFiles).toBe(3);
  });

  it("scans files recursively", () => {
    fs.mkdirSync(path.join(tmpDir, "subdir"));
    fs.writeFileSync(path.join(tmpDir, "root.mp4"), "video data");
    fs.writeFileSync(path.join(tmpDir, "subdir", "nested.mp3"), "audio data");

    const result = scanFolder(tmpDir);
    expect(result.files).toHaveLength(2);
  });

  it("classifies files correctly", () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "video data");
    fs.writeFileSync(path.join(tmpDir, "song.wav"), "audio data");
    fs.writeFileSync(path.join(tmpDir, "photo.jpg"), "image data");
    fs.writeFileSync(path.join(tmpDir, "doc.pdf"), "document data");
    fs.writeFileSync(path.join(tmpDir, "backup.zip"), "archive data");
    fs.writeFileSync(path.join(tmpDir, "data.xyz"), "other data");

    const result = scanFolder(tmpDir);
    const categories = result.files.map((f) => f.category);
    expect(categories).toContain("video");
    expect(categories).toContain("audio");
    expect(categories).toContain("image");
    expect(categories).toContain("document");
    expect(categories).toContain("archive");
    expect(categories).toContain("other");
  });

  it("provides correct file metadata", () => {
    fs.writeFileSync(path.join(tmpDir, "test.mp4"), "video data");

    const result = scanFolder(tmpDir);
    expect(result.files[0].name).toBe("test.mp4");
    expect(result.files[0].extension).toBe(".mp4");
    expect(result.files[0].category).toBe("video");
    expect(result.files[0].size).toBeGreaterThan(0);
    expect(result.files[0].status).toBe("pending");
  });

  it("provides correct relative paths", () => {
    fs.mkdirSync(path.join(tmpDir, "sub"));
    fs.writeFileSync(path.join(tmpDir, "root.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "sub", "nested.mp3"), "data");

    const result = scanFolder(tmpDir);
    const rootFile = result.files.find((f) => f.name === "root.mp4");
    const nestedFile = result.files.find((f) => f.name === "nested.mp3");

    expect(rootFile?.relativePath).toBe("root.mp4");
    expect(nestedFile?.relativePath).toBe(path.join("sub", "nested.mp3"));
  });

  it("provides absolute paths", () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "data");

    const result = scanFolder(tmpDir);
    expect(result.files[0].absolutePath).toBe(path.join(tmpDir, "clip.mp4"));
  });

  it("calculates category summary", () => {
    fs.writeFileSync(path.join(tmpDir, "a.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "b.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "c.mp3"), "data");
    fs.writeFileSync(path.join(tmpDir, "d.png"), "data");

    const result = scanFolder(tmpDir);
    expect(result.categorySummary["video"]).toBe(2);
    expect(result.categorySummary["audio"]).toBe(1);
    expect(result.categorySummary["image"]).toBe(1);
  });

  it("skips .sortforge metadata folder", () => {
    fs.mkdirSync(path.join(tmpDir, ".sortforge"));
    fs.writeFileSync(path.join(tmpDir, ".sortforge", "manifest.json"), "{}");
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "data");

    const result = scanFolder(tmpDir);
    expect(result.files).toHaveLength(1);
    expect(result.files[0].name).toBe("clip.mp4");
  });

  it("generates unique ids for files", () => {
    fs.writeFileSync(path.join(tmpDir, "a.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "b.mp3"), "data");

    const result = scanFolder(tmpDir);
    const ids = result.files.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("handles files with no extension", () => {
    fs.writeFileSync(path.join(tmpDir, "Makefile"), "data");

    const result = scanFolder(tmpDir);
    expect(result.files[0].category).toBe("other");
    expect(result.files[0].extension).toBe("");
  });

  it("handles deeply nested files", () => {
    const deepDir = path.join(tmpDir, "a", "b", "c", "d");
    fs.mkdirSync(deepDir, { recursive: true });
    fs.writeFileSync(path.join(deepDir, "deep.mp4"), "data");

    const result = scanFolder(tmpDir);
    expect(result.files).toHaveLength(1);
    expect(result.files[0].relativePath).toContain("a");
  });
});
