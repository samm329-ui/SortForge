"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.pathExists = pathExists;
exports.isDirectory = isDirectory;
exports.isFile = isFile;
exports.ensureDir = ensureDir;
exports.moveFile = moveFile;
exports.getFileSize = getFileSize;
exports.getFileTimestamps = getFileTimestamps;
const fs = __importStar(require("fs"));
/**
 * Check if a path exists.
 */
function pathExists(filePath) {
    return fs.existsSync(filePath);
}
/**
 * Check if a path is a directory.
 */
function isDirectory(dirPath) {
    try {
        return fs.statSync(dirPath).isDirectory();
    }
    catch {
        return false;
    }
}
/**
 * Check if a path is a file.
 */
function isFile(filePath) {
    try {
        return fs.statSync(filePath).isFile();
    }
    catch {
        return false;
    }
}
/**
 * Create a directory recursively.
 */
function ensureDir(dirPath) {
    fs.mkdirSync(dirPath, { recursive: true });
}
/**
 * Move a file from source to target.
 */
function moveFile(source, target) {
    fs.renameSync(source, target);
}
/**
 * Get file size in bytes.
 */
function getFileSize(filePath) {
    try {
        return fs.statSync(filePath).size;
    }
    catch {
        return 0;
    }
}
/**
 * Get file timestamps.
 */
function getFileTimestamps(filePath) {
    try {
        const stat = fs.statSync(filePath);
        return {
            created: stat.birthtime.toISOString(),
            modified: stat.mtime.toISOString(),
        };
    }
    catch {
        return { created: "", modified: "" };
    }
}
//# sourceMappingURL=fs-utils.js.map