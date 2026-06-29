export declare class OrganizerError extends Error {
    readonly code: string;
    readonly recoverable: boolean;
    constructor(code: string, message: string, recoverable?: boolean);
    static invalidSession(): OrganizerError;
    static bridgeUnavailable(): OrganizerError;
    static folderAccessDenied(path: string): OrganizerError;
    static pathTraversalRejected(target: string): OrganizerError;
    static fileAlreadyExists(path: string): OrganizerError;
    static folderCreationFailed(path: string, reason: string): OrganizerError;
    static fileMoveFailed(source: string, target: string, reason: string): OrganizerError;
    static fileLocked(path: string): OrganizerError;
}
//# sourceMappingURL=organizer-error.d.ts.map