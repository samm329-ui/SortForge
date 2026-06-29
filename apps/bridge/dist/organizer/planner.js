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
exports.buildPlan = buildPlan;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const classify_1 = require("../scanner/classify");
function buildPlan(scanResult) {
    const { folderPath, files } = scanResult;
    const operations = [];
    const foldersToCreate = [];
    const filesToMove = [];
    const filesToSkip = [];
    const neededCategories = new Set();
    for (const file of files) {
        neededCategories.add(file.category);
    }
    for (const category of neededCategories) {
        const folderName = classify_1.CATEGORY_FOLDER_NAMES[category];
        const folderPath_target = path.join(folderPath, folderName);
        if (!fs.existsSync(folderPath_target)) {
            foldersToCreate.push(folderPath_target);
            operations.push({
                id: `create-folder-${category}`,
                type: "create-folder",
                targetPath: folderPath_target,
                status: "pending",
                message: `Create ${folderName} folder`,
            });
        }
    }
    for (const file of files) {
        const folderName = classify_1.CATEGORY_FOLDER_NAMES[file.category];
        const targetDir = path.join(folderPath, folderName);
        const targetPath = path.join(targetDir, file.name);
        if (path.dirname(file.absolutePath) === targetDir) {
            filesToSkip.push({ file, reason: "Already in correct folder" });
            operations.push({
                id: `skip-${file.id}`,
                type: "skip-file",
                sourcePath: file.absolutePath,
                status: "pending",
                message: `Skip ${file.name} (already in ${folderName})`,
            });
            continue;
        }
        filesToMove.push({ file, targetPath });
        operations.push({
            id: `move-${file.id}`,
            type: "move-file",
            sourcePath: file.absolutePath,
            targetPath,
            status: "pending",
            message: `Move ${file.name} to ${folderName}`,
        });
    }
    return {
        folderPath,
        operations,
        foldersToCreate,
        filesToMove,
        filesToSkip,
    };
}
//# sourceMappingURL=planner.js.map