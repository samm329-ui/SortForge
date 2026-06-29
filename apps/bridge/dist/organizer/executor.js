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
exports.executePlan = executePlan;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const crypto = __importStar(require("crypto"));
const name_utils_1 = require("../utils/name-utils");
/**
 * Execute an organization plan: create folders, move files, emit events.
 */
async function executePlan(plan, onEvent) {
    const jobId = crypto.randomUUID();
    const startTime = Date.now();
    let filesOrganized = 0;
    let foldersCreated = 0;
    let filesSkipped = 0;
    let duplicatesResolved = 0;
    const errors = [];
    const emit = (event) => onEvent(event);
    emit({
        type: "job-started",
        jobId,
        timestamp: Date.now(),
        payload: { folderPath: plan.folderPath, totalOperations: plan.operations.length },
    });
    // Phase 1: Create folders
    for (const op of plan.operations) {
        if (op.type !== "create-folder")
            continue;
        if (!op.targetPath)
            continue;
        op.status = "running";
        try {
            fs.mkdirSync(op.targetPath, { recursive: true });
            op.status = "done";
            foldersCreated++;
            emit({
                type: "folder-created",
                jobId,
                timestamp: Date.now(),
                payload: { path: op.targetPath, folderName: path.basename(op.targetPath) },
            });
        }
        catch (err) {
            op.status = "error";
            const msg = `Failed to create folder ${op.targetPath}: ${err}`;
            op.message = msg;
            errors.push(msg);
            emit({
                type: "job-failed",
                jobId,
                timestamp: Date.now(),
                payload: { error: msg },
            });
        }
    }
    // Phase 2: Move files
    for (const op of plan.operations) {
        if (op.type !== "move-file")
            continue;
        if (!op.sourcePath || !op.targetPath)
            continue;
        op.status = "running";
        emit({
            type: "file-move-started",
            jobId,
            timestamp: Date.now(),
            payload: { sourcePath: op.sourcePath, targetPath: op.targetPath },
        });
        try {
            // Ensure target directory exists
            const targetDir = path.dirname(op.targetPath);
            if (!fs.existsSync(targetDir)) {
                fs.mkdirSync(targetDir, { recursive: true });
            }
            // Resolve duplicates
            let finalTarget = op.targetPath;
            if (fs.existsSync(finalTarget)) {
                finalTarget = (0, name_utils_1.resolveDuplicate)(op.targetPath);
                duplicatesResolved++;
                emit({
                    type: "duplicate-resolved",
                    jobId,
                    timestamp: Date.now(),
                    payload: {
                        originalPath: op.targetPath,
                        resolvedPath: finalTarget,
                        fileName: path.basename(op.sourcePath),
                    },
                });
            }
            // Move the file
            fs.renameSync(op.sourcePath, finalTarget);
            op.targetPath = finalTarget;
            op.status = "done";
            filesOrganized++;
            emit({
                type: "file-move-completed",
                jobId,
                timestamp: Date.now(),
                payload: {
                    sourcePath: op.sourcePath,
                    targetPath: finalTarget,
                    fileName: path.basename(op.sourcePath),
                },
            });
        }
        catch (err) {
            op.status = "error";
            const msg = `Failed to move ${op.sourcePath} to ${op.targetPath}: ${err}`;
            op.message = msg;
            errors.push(msg);
            emit({
                type: "job-failed",
                jobId,
                timestamp: Date.now(),
                payload: { error: msg, sourcePath: op.sourcePath },
            });
        }
    }
    // Phase 3: Handle skips
    for (const op of plan.operations) {
        if (op.type !== "skip-file")
            continue;
        op.status = "done";
        filesSkipped++;
        emit({
            type: "file-skipped",
            jobId,
            timestamp: Date.now(),
            payload: { sourcePath: op.sourcePath, reason: op.message },
        });
    }
    const duration = Date.now() - startTime;
    emit({
        type: "job-completed",
        jobId,
        timestamp: Date.now(),
        payload: {
            filesOrganized,
            foldersCreated,
            filesSkipped,
            duplicatesResolved,
            duration,
            errors: errors.length,
        },
    });
    return {
        jobId,
        filesOrganized,
        foldersCreated,
        filesSkipped,
        duplicatesResolved,
        errors,
        duration,
    };
}
//# sourceMappingURL=executor.js.map