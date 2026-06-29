export class OrganizerError extends Error {
  public readonly code: string;
  public readonly recoverable: boolean;

  constructor(code: string, message: string, recoverable = false) {
    super(message);
    this.name = "OrganizerError";
    this.code = code;
    this.recoverable = recoverable;
  }

  static invalidSession(): OrganizerError {
    return new OrganizerError("INVALID_SESSION", "Invalid or missing session", false);
  }

  static bridgeUnavailable(): OrganizerError {
    return new OrganizerError("BRIDGE_UNAVAILABLE", "Bridge server is not available", false);
  }

  static folderAccessDenied(path: string): OrganizerError {
    return new OrganizerError("FOLDER_ACCESS_DENIED", `Access denied to folder: ${path}`, false);
  }

  static pathTraversalRejected(target: string): OrganizerError {
    return new OrganizerError("PATH_TRAVERSAL_REJECTED", `Path traversal rejected: ${target}`, false);
  }

  static fileAlreadyExists(path: string): OrganizerError {
    return new OrganizerError("FILE_ALREADY_EXISTS", `File already exists: ${path}`, true);
  }

  static folderCreationFailed(path: string, reason: string): OrganizerError {
    return new OrganizerError("FOLDER_CREATION_FAILED", `Failed to create folder ${path}: ${reason}`, true);
  }

  static fileMoveFailed(source: string, target: string, reason: string): OrganizerError {
    return new OrganizerError("FILE_MOVE_FAILED", `Failed to move ${source} to ${target}: ${reason}`, true);
  }

  static fileLocked(path: string): OrganizerError {
    return new OrganizerError("FILE_LOCKED", `File is locked: ${path}`, true);
  }
}
