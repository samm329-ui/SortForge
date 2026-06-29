import { classifyFile, CATEGORY_MAP, getDestinationFolder } from "./classify";

describe("classifyFile", () => {
  it("classifies .mp4 as video", () => {
    expect(classifyFile("clip.mp4")).toBe("video");
  });

  it("classifies .mov as video", () => {
    expect(classifyFile("clip.mov")).toBe("video");
  });

  it("classifies .webm as video", () => {
    expect(classifyFile("clip.webm")).toBe("video");
  });

  it("classifies .avi as video", () => {
    expect(classifyFile("clip.avi")).toBe("video");
  });

  it("classifies .mkv as video", () => {
    expect(classifyFile("clip.mkv")).toBe("video");
  });

  it("classifies .mp3 as audio", () => {
    expect(classifyFile("song.mp3")).toBe("audio");
  });

  it("classifies .wav as audio", () => {
    expect(classifyFile("song.wav")).toBe("audio");
  });

  it("classifies .flac as audio", () => {
    expect(classifyFile("song.flac")).toBe("audio");
  });

  it("classifies .ogg as audio", () => {
    expect(classifyFile("song.ogg")).toBe("audio");
  });

  it("classifies .png as image", () => {
    expect(classifyFile("photo.png")).toBe("image");
  });

  it("classifies .jpg as image", () => {
    expect(classifyFile("photo.jpg")).toBe("image");
  });

  it("classifies .jpeg as image", () => {
    expect(classifyFile("photo.jpeg")).toBe("image");
  });

  it("classifies .webp as image", () => {
    expect(classifyFile("photo.webp")).toBe("image");
  });

  it("classifies .gif as image", () => {
    expect(classifyFile("photo.gif")).toBe("image");
  });

  it("classifies .svg as image", () => {
    expect(classifyFile("icon.svg")).toBe("image");
  });

  it("classifies .pdf as document", () => {
    expect(classifyFile("report.pdf")).toBe("document");
  });

  it("classifies .doc as document", () => {
    expect(classifyFile("notes.doc")).toBe("document");
  });

  it("classifies .docx as document", () => {
    expect(classifyFile("notes.docx")).toBe("document");
  });

  it("classifies .txt as document", () => {
    expect(classifyFile("readme.txt")).toBe("document");
  });

  it("classifies .zip as archive", () => {
    expect(classifyFile("backup.zip")).toBe("archive");
  });

  it("classifies .rar as archive", () => {
    expect(classifyFile("backup.rar")).toBe("archive");
  });

  it("classifies .7z as archive", () => {
    expect(classifyFile("backup.7z")).toBe("archive");
  });

  it("classifies .tar as archive", () => {
    expect(classifyFile("backup.tar")).toBe("archive");
  });

  it("classifies .gz as archive", () => {
    expect(classifyFile("backup.gz")).toBe("archive");
  });

  it("classifies unknown extension as other", () => {
    expect(classifyFile("data.xyz")).toBe("other");
  });

  it("classifies file with no extension as other", () => {
    expect(classifyFile("Makefile")).toBe("other");
  });

  it("handles uppercase extensions", () => {
    expect(classifyFile("CLIP.MP4")).toBe("video");
    expect(classifyFile("Photo.JPG")).toBe("image");
    expect(classifyFile("Song.WAV")).toBe("audio");
  });

  it("handles mixed case extensions", () => {
    expect(classifyFile("clip.Mp4")).toBe("video");
  });
});

describe("getDestinationFolder", () => {
  it("returns Videos for video category", () => {
    expect(getDestinationFolder("/project", "video")).toBe("/project/Videos");
  });

  it("returns Audio for audio category", () => {
    expect(getDestinationFolder("/project", "audio")).toBe("/project/Audio");
  });

  it("returns Images for image category", () => {
    expect(getDestinationFolder("/project", "image")).toBe("/project/Images");
  });

  it("returns Documents for document category", () => {
    expect(getDestinationFolder("/project", "document")).toBe("/project/Documents");
  });

  it("returns Archives for archive category", () => {
    expect(getDestinationFolder("/project", "archive")).toBe("/project/Archives");
  });

  it("returns Other for other category", () => {
    expect(getDestinationFolder("/project", "other")).toBe("/project/Other");
  });
});

describe("CATEGORY_MAP", () => {
  it("has all expected video extensions", () => {
    const videoExts = [".mp4", ".mov", ".webm", ".avi", ".mkv", ".flv", ".wmv"];
    for (const ext of videoExts) {
      expect(CATEGORY_MAP[ext]).toBe("video");
    }
  });

  it("has all expected audio extensions", () => {
    const audioExts = [".mp3", ".wav", ".flac", ".ogg", ".aac", ".wma"];
    for (const ext of audioExts) {
      expect(CATEGORY_MAP[ext]).toBe("audio");
    }
  });

  it("has all expected image extensions", () => {
    const imageExts = [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".bmp", ".tiff"];
    for (const ext of imageExts) {
      expect(CATEGORY_MAP[ext]).toBe("image");
    }
  });

  it("has all expected document extensions", () => {
    const docExts = [".pdf", ".doc", ".docx", ".txt", ".rtf", ".odt", ".xls", ".xlsx", ".ppt", ".pptx", ".csv"];
    for (const ext of docExts) {
      expect(CATEGORY_MAP[ext]).toBe("document");
    }
  });

  it("has all expected archive extensions", () => {
    const archiveExts = [".zip", ".rar", ".7z", ".tar", ".gz", ".bz2"];
    for (const ext of archiveExts) {
      expect(CATEGORY_MAP[ext]).toBe("archive");
    }
  });
});
