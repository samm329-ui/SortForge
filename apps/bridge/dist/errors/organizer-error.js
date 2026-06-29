"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrganizerError = void 0;
class OrganizerError extends Error {
    code;
    recoverable;
    constructor(code, message, recoverable = false) {
        super(message);
        this.name = "OrganizerError";
        this.code = code;
        this.recoverable = recoverable;
    }
    static invalidSession() {
        return new OrganizerError("INVALID_SESSION", "Invalid or missing session", false);
    }
    static bridgeUnavailable() {
        return new OrganizerError("BRIDGE_UNAVAILABLE", "Bridge server is not available", false);
    }
    static folderAccessDenied(path) {
        return new OrganizerError("FOLDER_ACCESS_DENIED", `Access denied to folder: ${path}`, false);
    }
    static pathTraversalRejected(target) {
        return new OrganizerError("PATH_TRAVERSAL_REJECTED", `Path traversal rejected: ${target}`, false);
    }
    static fileAlreadyExists(path) {
        return new OrganizerError("FILE_ALREADY_EXISTS", `File already exists: ${path}`, true);
    }
    static folderCreationFailed(path, reason) {
        return new OrganizerError("FOLDER_CREATION_FAILED", `Failed to create folder ${path}: ${reason}`, true);
    }
    static fileMoveFailed(source, target, reason) {
        return new OrganizerError("FILE_MOVE_FAILED", `Failed to move ${source} to ${target}: ${reason}`, true);
    }
    static fileLocked(path) {
        return new OrganizerError("FILE_LOCKED", `File is locked: ${path}`, true);
    }
}
exports.OrganizerError = OrganizerError;
//# sourceMappingURL=organizer-error.js.map