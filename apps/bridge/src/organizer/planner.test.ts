import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { scanFolder } from "../scanner/walk";
import { buildPlan } from "./planner";

function createTmpDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "sortforge-planner-test-"));
}

function cleanupDir(dir: string): void {
  fs.rmSync(dir, { recursive: true, force: true });
}

describe("buildPlan", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = createTmpDir();
  });

  afterEach(() => {
    cleanupDir(tmpDir);
  });

  it("creates folder operations for each category", () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "song.mp3"), "data");
    fs.writeFileSync(path.join(tmpDir, "photo.png"), "data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);

    expect(plan.foldersToCreate).toHaveLength(3);
    expect(plan.operations.filter((op) => op.type === "create-folder")).toHaveLength(3);
  });

  it("creates move operations for all files", () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "song.mp3"), "data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);

    expect(plan.filesToMove).toHaveLength(2);
    expect(plan.operations.filter((op) => op.type === "move-file")).toHaveLength(2);
  });

  it("skips files already in correct folder", () => {
    fs.mkdirSync(path.join(tmpDir, "Videos"));
    fs.writeFileSync(path.join(tmpDir, "Videos", "clip.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "song.mp3"), "data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);

    expect(plan.filesToSkip).toHaveLength(1);
    expect(plan.filesToMove).toHaveLength(1);
    expect(plan.filesToSkip[0].file.name).toBe("clip.mp4");
  });

  it("does not create folder if it already exists", () => {
    fs.mkdirSync(path.join(tmpDir, "Videos"));
    fs.writeFileSync(path.join(tmpDir, "Videos", "clip.mp4"), "data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);

    expect(plan.foldersToCreate).toHaveLength(0);
  });

  it("generates correct target paths", () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "song.mp3"), "data");
    fs.writeFileSync(path.join(tmpDir, "photo.png"), "data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);

    const videoMove = plan.filesToMove.find((f) => f.file.category === "video");
    const audioMove = plan.filesToMove.find((f) => f.file.category === "audio");
    const imageMove = plan.filesToMove.find((f) => f.file.category === "image");

    expect(videoMove?.targetPath).toBe(path.join(tmpDir, "Videos", "clip.mp4"));
    expect(audioMove?.targetPath).toBe(path.join(tmpDir, "Audio", "song.mp3"));
    expect(imageMove?.targetPath).toBe(path.join(tmpDir, "Images", "photo.png"));
  });

  it("returns empty plan for empty folder", () => {
    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);

    expect(plan.operations).toHaveLength(0);
    expect(plan.foldersToCreate).toHaveLength(0);
    expect(plan.filesToMove).toHaveLength(0);
    expect(plan.filesToSkip).toHaveLength(0);
  });

  it("operations have pending status", () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);

    for (const op of plan.operations) {
      expect(op.status).toBe("pending");
    }
  });
});
