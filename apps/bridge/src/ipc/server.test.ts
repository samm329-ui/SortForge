import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { createServer, BridgeServer } from "./server";

function createTmpDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "sortforge-ipc-test-"));
}

function cleanupDir(dir: string): void {
  fs.rmSync(dir, { recursive: true, force: true });
}

describe("Bridge HTTP Server", () => {
  let tmpDir: string;
  let bridge: BridgeServer;

  beforeAll(async () => {
    bridge = await createServer(0);
  });

  afterAll(async () => {
    await bridge.stop();
  });

  beforeEach(() => {
    tmpDir = createTmpDir();
  });

  afterEach(() => {
    cleanupDir(tmpDir);
  });

  it("GET /health returns ok", async () => {
    const res = await fetch(`http://localhost:${bridge.port}/health`);
    const data = await res.json() as Record<string, unknown>;
    expect(res.status).toBe(200);
    expect(data.status).toBe("ok");
  });

  it("GET /unknown returns 404", async () => {
    const res = await fetch(`http://localhost:${bridge.port}/unknown`);
    expect(res.status).toBe(404);
  });

  it("POST /scan without folderPath returns 400", async () => {
    const res = await fetch(`http://localhost:${bridge.port}/scan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    expect(res.status).toBe(400);
  });

  it("POST /scan returns scan result", async () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "song.mp3"), "data");

    const res = await fetch(`http://localhost:${bridge.port}/scan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folderPath: tmpDir }),
    });
    const data = await res.json() as Record<string, unknown>;
    expect(res.status).toBe(200);
    expect(data.totalFiles).toBe(2);
    expect((data.files as unknown[])).toHaveLength(2);
    expect(data.categorySummary).toBeDefined();
  });

  it("POST /organize without folderPath returns 400", async () => {
    const res = await fetch(`http://localhost:${bridge.port}/organize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    expect(res.status).toBe(400);
  });

  it("POST /organize returns 202 and starts organization", async () => {
    fs.writeFileSync(path.join(tmpDir, "clip.mp4"), "data");
    fs.writeFileSync(path.join(tmpDir, "song.mp3"), "data");

    const res = await fetch(`http://localhost:${bridge.port}/organize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folderPath: tmpDir }),
    });
    const data = await res.json() as Record<string, unknown>;
    expect(res.status).toBe(202);
    expect(data.message).toBe("Organization started");

    // Wait for operation to complete
    await new Promise((r) => setTimeout(r, 200));

    // Verify files were moved
    expect(fs.existsSync(path.join(tmpDir, "Videos", "clip.mp4"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "Audio", "song.mp3"))).toBe(true);
  });

  it("handles CORS preflight", async () => {
    const res = await fetch(`http://localhost:${bridge.port}/health`, {
      method: "OPTIONS",
    });
    expect(res.status).toBe(204);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
  });

  it("responds to POST /organize and moves files into correct folders", async () => {
    fs.writeFileSync(path.join(tmpDir, "doc.pdf"), "doc");
    fs.writeFileSync(path.join(tmpDir, "img.png"), "img");
    fs.writeFileSync(path.join(tmpDir, "archive.zip"), "zip");

    const res = await fetch(`http://localhost:${bridge.port}/organize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folderPath: tmpDir }),
    });
    expect(res.status).toBe(202);

    await new Promise((r) => setTimeout(r, 300));

    expect(fs.existsSync(path.join(tmpDir, "Documents", "doc.pdf"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "Images", "img.png"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "Archives", "archive.zip"))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, "doc.pdf"))).toBe(false);
  });
});
