"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CATEGORY_FOLDER_NAMES = exports.CATEGORY_MAP = void 0;
exports.classifyFile = classifyFile;
exports.getDestinationFolder = getDestinationFolder;
exports.CATEGORY_MAP = {
    // Video
    ".mp4": "video",
    ".mov": "video",
    ".webm": "video",
    ".avi": "video",
    ".mkv": "video",
    ".flv": "video",
    ".wmv": "video",
    ".m4v": "video",
    ".mpg": "video",
    ".mpeg": "video",
    // Audio
    ".mp3": "audio",
    ".wav": "audio",
    ".flac": "audio",
    ".ogg": "audio",
    ".aac": "audio",
    ".wma": "audio",
    ".m4a": "audio",
    ".opus": "audio",
    // Image
    ".png": "image",
    ".jpg": "image",
    ".jpeg": "image",
    ".webp": "image",
    ".gif": "image",
    ".svg": "image",
    ".bmp": "image",
    ".tiff": "image",
    ".tif": "image",
    ".ico": "image",
    ".heic": "image",
    ".heif": "image",
    // Document
    ".pdf": "document",
    ".doc": "document",
    ".docx": "document",
    ".txt": "document",
    ".rtf": "document",
    ".odt": "document",
    ".xls": "document",
    ".xlsx": "document",
    ".ppt": "document",
    ".pptx": "document",
    ".csv": "document",
    ".md": "document",
    // Archive
    ".zip": "archive",
    ".rar": "archive",
    ".7z": "archive",
    ".tar": "archive",
    ".gz": "archive",
    ".bz2": "archive",
    ".xz": "archive",
};
exports.CATEGORY_FOLDER_NAMES = {
    video: "Videos",
    audio: "Audio",
    image: "Images",
    document: "Documents",
    archive: "Archives",
    other: "Other",
};
/**
 * Classify a file by its extension.
 * Returns the FileCategory for the given filename.
 */
function classifyFile(fileName) {
    const lastDot = fileName.lastIndexOf(".");
    if (lastDot === -1)
        return "other";
    const ext = fileName.slice(lastDot).toLowerCase();
    return exports.CATEGORY_MAP[ext] ?? "other";
}
/**
 * Get the destination folder path for a given category.
 */
function getDestinationFolder(basePath, category) {
    const folderName = exports.CATEGORY_FOLDER_NAMES[category];
    return `${basePath}/${folderName}`;
}
//# sourceMappingURL=classify.js.map