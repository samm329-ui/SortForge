import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { scanFolder } from "../scanner/walk";
import { buildPlan } from "./planner";
import { executePlan, OrganizerEvent } from "./executor";

function createTmpDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "sortforge-executor-test-"));
}

function cleanupDir(dir: string): void {
  fs.rmSync(dir, { recursive: true, force: true });
}

describe("executePlan", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = createTmpDir();
  });

  afterEach(() => {
    cleanupDir(tmpDir);
  });

  it("creates category folders on disk", async () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "song.mp3"), "data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);
    const events: OrganizerEvent[] = [];
    await executePlan(plan, (e) => events.push(e));

    expect(fs.existsSync(path.join(tmpDir, "Videos"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "Audio"))).toBe(true);
  });

  it("moves files into correct category folders", async () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "video data");
    fs.writeFileSync(path.join(tmpDir, "song.mp3"), "audio data");
    fs.writeFileSync(path.join(tmpDir, "photo.png"), "image data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);
    await executePlan(plan, () => {});

    expect(fs.existsSync(path.join(tmpDir, "Videos", "clip.mp4"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "Audio", "song.mp3"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "Images", "photo.png"))).toBe(true);

    // Original files should be gone
    expect(fs.existsSync(path.join(tmpDir, "clip.mp4"))).toBe(false);
    expect(fs.existsSync(path.join(tmpDir, "song.mp3"))).toBe(false);
    expect(fs.existsSync(path.join(tmpDir, "photo.png"))).toBe(false);
  });

  it("emits correct events in order", async () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);
    const events: OrganizerEvent[] = [];
    await executePlan(plan, (e) => events.push(e));

    const types = events.map((e) => e.type);
    expect(types[0]).toBe("job-started");
    expect(types).toContain("folder-created");
    expect(types).toContain("file-move-started");
    expect(types).toContain("file-move-completed");
    expect(types[types.length - 1]).toBe("job-completed");
  });

  it("returns correct result counts", async () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "song.mp3"), "data");
    fs.mkdirSync(path.join(tmpDir, "Videos"));
    fs.writeFileSync(path.join(tmpDir, "Videos", "existing.mp4"), "data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);
    const result = await executePlan(plan, () => {});

    expect(result.filesOrganized).toBe(2);
    expect(result.errors).toHaveLength(0);
  });

  it("handles duplicate files by renaming", async () => {
    fs.mkdirSync(path.join(tmpDir, "Videos"));
    fs.writeFileSync(path.join(tmpDir, "Videos", "clip.mp4"), "existing data");
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "new data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);
    const events: OrganizerEvent[] = [];
    const result = await executePlan(plan, (e) => events.push(e));

    expect(fs.existsSync(path.join(tmpDir, "Videos", "clip.mp4"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "Videos", "clip (1).mp4"))).toBe(true);
    expect(result.duplicatesResolved).toBe(1);
    expect(events.some((e) => e.type === "duplicate-resolved")).toBe(true);
  });

  it("skips files already in correct folder", async () => {
    fs.mkdirSync(path.join(tmpDir, "Videos"));
    fs.writeFileSync(path.join(tmpDir, "Videos", "clip.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "song.mp3"), "data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);
    const result = await executePlan(plan, () => {});

    expect(result.filesSkipped).toBe(1);
    expect(result.filesOrganized).toBe(1);
    expect(fs.existsSync(path.join(tmpDir, "Videos", "clip.mp4"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "Audio", "song.mp3"))).toBe(true);
  });

  it("all events have matching jobId", async () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "data");

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);
    const events: OrganizerEvent[] = [];
    const result = await executePlan(plan, (e) => events.push(e));

    for (const event of events) {
      expect(event.jobId).toBe(result.jobId);
    }
  });

  it("preserves file content after move", async () => {
    const content = "important file content 12345";
    fs.writeFileSync(path.join(tmpDir, "data.txt"), content);

    const scan = scanFolder(tmpDir);
    const plan = buildPlan(scan);
    await executePlan(plan, () => {});

    const movedContent = fs.readFileSync(path.join(tmpDir, "Documents", "data.txt"), "utf-8");
    expect(movedContent).toBe(content);
  });
});
