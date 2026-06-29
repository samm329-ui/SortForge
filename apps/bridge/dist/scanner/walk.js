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
exports.scanFolder = scanFolder;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const crypto = __importStar(require("crypto"));
const classify_1 = require("./classify");
/**
 * Recursively scan a folder and classify all files.
 */
function scanFolder(folderPath) {
    const files = [];
    const categorySummary = {};
    walkDir(folderPath, folderPath, files, categorySummary);
    return {
        folderPath,
        files,
        categorySummary,
        totalFiles: files.length,
    };
}
function walkDir(currentDir, basePath, files, categorySummary) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);
        // Skip .sortforge metadata folder
        if (entry.isDirectory() && entry.name === ".sortforge") {
            continue;
        }
        if (entry.isDirectory()) {
            walkDir(fullPath, basePath, files, categorySummary);
        }
        else if (entry.isFile()) {
            const stat = fs.statSync(fullPath);
            const ext = path.extname(entry.name).toLowerCase();
            const category = (0, classify_1.classifyFile)(entry.name);
            const file = {
                id: crypto.randomUUID(),
                name: entry.name,
                extension: ext,
                absolutePath: fullPath,
                relativePath: path.relative(basePath, fullPath),
                category,
                size: stat.size,
                createdAt: stat.birthtime.toISOString(),
                modifiedAt: stat.mtime.toISOString(),
                status: "pending",
            };
            files.push(file);
            categorySummary[category] = (categorySummary[category] || 0) + 1;
        }
    }
}
//# sourceMappingURL=walk.js.map