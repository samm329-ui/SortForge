import * as path from "path";
import * as os from "os";
import { isInsideBase, getRelativePath, getExtension, getBaseName } from "./path-utils";

describe("isInsideBase", () => {
  it("returns true for files inside base", () => {
    expect(isInsideBase("/project", "/project/Videos/clip.mp4")).toBe(true);
  });

  it("returns true for files directly in base", () => {
    expect(isInsideBase("/project", "/project/clip.mp4")).toBe(true);
  });

  it("returns true for the base path itself", () => {
    expect(isInsideBase("/project", "/project")).toBe(true);
  });

  it("returns false for paths outside base", () => {
    expect(isInsideBase("/project", "/other/clip.mp4")).toBe(false);
  });

  it("returns false for path traversal attempts", () => {
    expect(isInsideBase("/project", "/project/../etc/passwd")).toBe(false);
  });

  it("returns false for sibling directories", () => {
    expect(isInsideBase("/project/A", "/project/B/clip.mp4")).toBe(false);
  });

  it("handles Windows-style paths", () => {
    if (os.platform() === "win32") {
      expect(isInsideBase("C:\\project", "C:\\project\\Videos\\clip.mp4")).toBe(true);
      expect(isInsideBase("C:\\project", "D:\\project\\clip.mp4")).toBe(false);
    }
  });
});

describe("getRelativePath", () => {
  it("returns relative path between base and target", () => {
    const result = getRelativePath("/project", "/project/Videos/clip.mp4");
    expect(result).toBe(path.join("Videos", "clip.mp4"));
  });

  it("returns empty string for same path", () => {
    const result = getRelativePath("/project", "/project");
    expect(result).toBe("");
  });
});

describe("getExtension", () => {
  it("returns extension with dot", () => {
    expect(getExtension("clip.mp4")).toBe(".mp4");
    expect(getExtension("file.txt")).toBe(".txt");
  });

  it("returns lowercase extension", () => {
    expect(getExtension("clip.MP4")).toBe(".mp4");
  });

  it("returns empty string for no extension", () => {
    expect(getExtension("Makefile")).toBe("");
  });
});

describe("getBaseName", () => {
  it("returns filename without extension", () => {
    expect(getBaseName("clip.mp4")).toBe("clip");
    expect(getBaseName("file.txt")).toBe("file");
  });

  it("returns full name if no extension", () => {
    expect(getBaseName("Makefile")).toBe("Makefile");
  });
});
