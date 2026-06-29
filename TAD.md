# Technical Architecture Document

## SortForge

**Version:** 1.0
**Status:** Draft
**Scope:** Standalone file organizer for local folders
**Primary Goal:** Organize files on the user’s computer permanently, with live visual feedback as folders are created and files are moved.

---

# 1. Purpose

SortForge is a local file organization application. The user selects a folder, clicks **Organize**, and the system automatically creates category folders and moves files into them permanently on disk.

This is not a project manager, not a cloud sync tool, and not a video editor. Version 1 is only a file organizer.

The key experience requirement is:

> The user should see the folders being created and the files being placed into them in real time, instead of seeing a generic loading screen.

---

# 2. Product Principles

SortForge is built around five design principles:

1. **Permanent filesystem changes**
   The result must exist on the user’s computer after the operation completes.

2. **Live visible progress**
   Progress is shown as real file and folder activity, not a fake percentage bar.

3. **Stateless organization**
   The current filesystem is the source of truth. The system does not depend on browser memory or a browser cache to remember the last run.

4. **Safe operations only**
   Files are never moved outside the selected folder tree. Duplicate handling must prevent accidental overwrite.

5. **Future scalability**
   The architecture should support future features such as monitoring, custom rules, project memory, and smarter categorization without rewriting the foundation.

---

# 3. Recommended Technology Stack

## 3.1 Frontend

* **Next.js**
* **React**
* **TypeScript**
* **Tailwind CSS**
* **shadcn/ui**
* **Zustand** for UI state
* **TanStack Query** for async operations and event hydration
* **Zod** for schema validation
* **Motion** or **Framer Motion** for UI micro-animations

## 3.2 Local Bridge

A small local service runs on the user’s machine and performs filesystem operations.

Recommended implementation:

* **Rust**
* **Tokio** for async runtime
* **Serde** for serialization
* **Tauri-style IPC pattern** or localhost HTTP/WebSocket
* **notify** for filesystem watching
* **walkdir** for recursive directory traversal
* **rusqlite** or **SQLite** for optional history/cache
* **thiserror** / **anyhow** for error handling
* **tracing** for logs

## 3.3 Storage

Version 1 should not depend on a browser database for project state.

Recommended storage layers:

* **Filesystem itself** as the source of truth
* Optional hidden metadata folder inside the selected folder
* Optional local SQLite database for logs, cache, or history
* Optional JSON manifest for project metadata

---

# 4. High-Level Architecture

```text
Browser UI
   |
   | HTTP / WebSocket / IPC over localhost
   |
Local Bridge
   |
   | filesystem operations
   |
Operating System Filesystem
```

The frontend is only responsible for user interaction and visualization.

The bridge is responsible for:

* scanning the folder
* classifying files
* creating folders
* moving files
* handling duplicates
* emitting events
* reporting errors
* optionally watching changes after organization

---

# 5. Core User Flow

## 5.1 Initial Flow

1. User opens SortForge.
2. User clicks **Select Folder**.
3. User chooses a folder.
4. SortForge scans the folder recursively.
5. SortForge categorizes files by extension.
6. User clicks **Organize**.
7. SortForge creates folders as needed.
8. Files are moved one by one.
9. The UI shows live folder creation and file placement.
10. Operation completes with a summary.

## 5.2 Post-Organization Flow

If the user drops more files into the same folder later:

1. User opens the same folder again.
2. SortForge scans the current filesystem state.
3. New files are detected.
4. Files already in correct folders are skipped.
5. Newly dumped files are organized too.

This makes the organizer repeatable and safe to run multiple times.

---

# 6. System Architecture

## 6.1 Frontend Responsibilities

The frontend should:

* let the user select a folder
* show the selected folder path
* display scan results
* show the live organization tree
* show file/folder creation events
* show operation logs
* show errors
* offer an **Organize** button
* show a completion summary

The frontend should **not**:

* directly move files
* directly create folders
* perform classification logic
* depend on browser memory for source-of-truth project state

## 6.2 Bridge Responsibilities

The bridge should:

* receive a folder path
* validate access boundaries
* recursively scan files
* classify files by extension
* create destination folders
* move files safely
* resolve filename collisions
* stream event updates
* optionally store logs and manifests

---

# 7. Repository Structure

A scalable monorepo structure is recommended.

```text
sortforge/
├── apps/
│   ├── web/
│   └── bridge/
├── packages/
│   ├── shared/
│   ├── ui/
│   ├── protocol/
│   └── file-types/
├── docs/
├── scripts/
├── configs/
└── .github/
```

---

## 7.1 `apps/web`

The browser-facing application.

### Responsibilities

* UI rendering
* folder picker interaction
* live progress rendering
* activity feed
* event consumption from bridge
* settings UI
* completion screen

### Key folders

* `src/app`
* `src/components`
* `src/features`
* `src/hooks`
* `src/store`
* `src/lib`
* `src/types`

---

## 7.2 `apps/bridge`

The local native service.

### Responsibilities

* folder scanning
* organization engine
* duplicate resolution
* event emission
* log generation
* optional file watcher
* optional local cache
* security checks

### Key folders

* `src/commands`
* `src/scanner`
* `src/organizer`
* `src/watchers`
* `src/ipc`
* `src/models`
* `src/services`
* `src/utils`
* `src/errors`

---

## 7.3 `packages/shared`

Shared domain logic used by both frontend and bridge.

### Responsibilities

* file type definitions
* shared event schemas
* folder naming rules
* shared constants
* shared validation schemas

---

## 7.4 `packages/protocol`

Defines the message contract between web and bridge.

### Responsibilities

* command schemas
* event schemas
* request/response types
* versioning strategy
* backward compatibility helpers

---

## 7.5 `packages/file-types`

A centralized type classification package.

### Responsibilities

* extension-to-category mapping
* MIME fallback mapping
* category metadata
* default folder naming rules

---

# 8. Detailed Folder Responsibilities

## 8.1 Frontend Structure

```text
apps/web/src/
├── app/
│   ├── page.tsx
│   ├── layout.tsx
│   └── api/
├── components/
│   ├── folder-picker.tsx
│   ├── organize-button.tsx
│   ├── file-tree-view.tsx
│   ├── activity-feed.tsx
│   ├── folder-status-card.tsx
│   └── summary-panel.tsx
├── features/
│   └── organizer/
│       ├── organizer-screen.tsx
│       ├── organizer-header.tsx
│       ├── organizer-tree.tsx
│       ├── organizer-progress.tsx
│       ├── organizer-events.ts
│       └── organizer-state.ts
├── hooks/
│   ├── use-bridge-connection.ts
│   ├── use-organizer-events.ts
│   └── use-folder-session.ts
├── store/
│   └── organizer-store.ts
├── lib/
│   ├── bridge-client.ts
│   ├── event-normalizer.ts
│   └── path-utils.ts
└── types/
    └── organizer.ts
```

### File responsibilities

* `page.tsx`
  Main page entry.

* `layout.tsx`
  Shared app shell.

* `folder-picker.tsx`
  Opens folder selection and passes the chosen folder to the bridge.

* `organize-button.tsx`
  Starts organization.

* `file-tree-view.tsx`
  Renders the live created folder tree and file placement state.

* `activity-feed.tsx`
  Shows every operation event in plain language.

* `organizer-screen.tsx`
  Page composition for the organizer workflow.

* `use-bridge-connection.ts`
  Handles bridge connection status.

* `bridge-client.ts`
  Low-level bridge API wrapper.

* `organizer-store.ts`
  UI state for selected folder, job status, tree state, errors, and logs.

---

## 8.2 Bridge Structure

```text
apps/bridge/src/
├── main.rs
├── lib.rs
├── commands/
│   ├── select_folder.rs
│   ├── scan_folder.rs
│   ├── organize_folder.rs
│   └── get_status.rs
├── scanner/
│   ├── mod.rs
│   ├── walk.rs
│   ├── classify.rs
│   └── metadata.rs
├── organizer/
│   ├── mod.rs
│   ├── planner.rs
│   ├── executor.rs
│   ├── duplicate.rs
│   ├── mover.rs
│   └── rules.rs
├── watchers/
│   ├── mod.rs
│   └── folder_watcher.rs
├── ipc/
│   ├── mod.rs
│   ├── server.rs
│   ├── events.rs
│   └── messages.rs
├── services/
│   ├── session_service.rs
│   ├── log_service.rs
│   └── manifest_service.rs
├── models/
│   ├── file_node.rs
│   ├── folder_node.rs
│   ├── operation.rs
│   ├── session.rs
│   └── result.rs
├── utils/
│   ├── path_utils.rs
│   ├── fs_utils.rs
│   └── name_utils.rs
├── errors/
│   ├── mod.rs
│   └── organizer_error.rs
└── config/
    ├── mod.rs
    └── defaults.rs
```

### File responsibilities

* `main.rs`
  Entry point for the bridge process.

* `server.rs`
  Starts localhost communication.

* `events.rs`
  Defines streamed event types.

* `walk.rs`
  Recursively scans folders.

* `classify.rs`
  Maps extensions to categories.

* `planner.rs`
  Builds the list of folder creation and file move operations.

* `executor.rs`
  Executes the plan step by step.

* `duplicate.rs`
  Resolves naming collisions.

* `mover.rs`
  Performs the actual file move.

* `folder_watcher.rs`
  Optional watcher for new dumped files after organization.

* `session_service.rs`
  Stores selected folder session and permissions.

* `manifest_service.rs`
  Optional hidden metadata inside the selected folder.

---

# 9. Domain Model

## 9.1 Categories

Default categories:

* Videos
* Audio
* Images
* Documents
* Archives
* Other

## 9.2 File Node

```ts
export type FileCategory =
  | "video"
  | "audio"
  | "image"
  | "document"
  | "archive"
  | "other";

export interface FileNode {
  id: string;
  name: string;
  extension: string;
  absolutePath: string;
  relativePath: string;
  category: FileCategory;
  size: number;
  createdAt?: string;
  modifiedAt?: string;
  status: "pending" | "moving" | "done" | "skipped" | "error";
}
```

## 9.3 Folder Node

```ts
export interface FolderNode {
  id: string;
  name: string;
  relativePath: string;
  children: Array<FolderNode | FileNode>;
  status: "pending" | "creating" | "created" | "error";
}
```

## 9.4 Operation

```ts
export interface OrganizeOperation {
  id: string;
  type: "create-folder" | "move-file" | "rename-file" | "skip-file";
  sourcePath?: string;
  targetPath?: string;
  status: "pending" | "running" | "done" | "error";
  message?: string;
}
```

## 9.5 Event

```ts
export interface OrganizerEvent {
  type:
    | "job-started"
    | "folder-created"
    | "file-classified"
    | "file-move-started"
    | "file-move-completed"
    | "file-skipped"
    | "duplicate-resolved"
    | "job-completed"
    | "job-failed";

  jobId: string;
  timestamp: number;
  payload: Record<string, unknown>;
}
```

---

# 10. Pipeline

## 10.1 Main Pipeline

```text
Select Folder
   ↓
Validate Session
   ↓
Recursive Scan
   ↓
Classify Files
   ↓
Build Organization Plan
   ↓
Create Required Folders
   ↓
Move Files
   ↓
Emit Events
   ↓
Render Live UI
   ↓
Job Complete
```

## 10.2 Step-by-Step Behavior

### Step 1: Folder Selection

The user selects a folder. The bridge receives the path and validates that the operation is allowed only inside that folder tree.

### Step 2: Recursive Scan

The bridge walks the folder tree recursively and collects all file nodes.

### Step 3: Classification

Each file is assigned a category based on extension.

Example:

* `.mp4` → video
* `.wav` → audio
* `.png` → image
* `.pdf` → document

### Step 4: Plan Generation

The bridge determines which folders must be created and which files must be moved.

### Step 5: Folder Creation

Folders are created before any file moves happen.

### Step 6: File Movement

Files are moved one at a time.

### Step 7: Event Emission

Each meaningful action emits an event to the frontend.

### Step 8: Live Rendering

The frontend updates the visible folder tree instantly.

---

# 11. Live Progress Model

The UI should not be a plain loader.

It should render actual activity.

Example visible state:

```text
Project/
├── Videos/
│   ├── intro.mp4 ✓
│   └── demo.mov ✓
├── Audio/
│   └── music.wav ✓
├── Images/
│   ├── cover.png ✓
│   └── bg.webp ✓
└── Documents/
    └── script.pdf ✓
```

While the operation runs, users should see:

* folders appear
* files move into folders
* status markers change from pending to done
* logs append in real time

This is more trustworthy than a loading bar.

---

# 12. Duplicate Handling

If a file name already exists in the target folder, the system must not overwrite it.

Example:

* `clip.mp4`
* `clip (1).mp4`
* `clip (2).mp4`

Rule:

1. Detect conflict.
2. Find the next safe name.
3. Move file using that safe name.
4. Emit a duplicate resolution event.

---

# 13. Organization Rules

## Default rule set

* Videos go to `Videos`
* Audio goes to `Audio`
* Images go to `Images`
* Documents go to `Documents`
* Archives go to `Archives`
* Everything else goes to `Other`

## Rule engine expectation

The architecture should allow later customization, but Version 1 should use a fixed deterministic mapping.

---

# 14. Optional Hidden Manifest

The manifest is not required for Version 1, but the architecture should support it.

Example hidden folder:

```text
.sortforge/
├── manifest.json
├── logs/
└── cache/
```

Purpose:

* store job history
* store configuration
* store cached scan summaries
* store optional watcher metadata

This folder is local to the selected project folder and is never used as the primary source of truth.

---

# 15. Example Code

## 15.1 Frontend: Start Organization

```ts
import { useState } from "react";

export function OrganizeButton() {
  const [busy, setBusy] = useState(false);

  async function handleOrganize() {
    setBusy(true);
    try {
      await fetch("http://localhost:43125/organize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderId: "selected-folder-id" }),
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <button onClick={handleOrganize} disabled={busy}>
      {busy ? "Organizing..." : "Organize"}
    </button>
  );
}
```

## 15.2 Frontend: Subscribe to Events

```ts
const socket = new WebSocket("ws://localhost:43125/events");

socket.onmessage = (event) => {
  const message = JSON.parse(event.data);

  if (message.type === "folder-created") {
    console.log("Folder created:", message.payload.path);
  }

  if (message.type === "file-move-completed") {
    console.log("Moved:", message.payload.fileName);
  }
};
```

## 15.3 Bridge: Classify File

```ts
const CATEGORY_MAP: Record<string, string> = {
  ".mp4": "video",
  ".mov": "video",
  ".webm": "video",
  ".mp3": "audio",
  ".wav": "audio",
  ".png": "image",
  ".jpg": "image",
  ".jpeg": "image",
  ".webp": "image",
  ".pdf": "document",
  ".zip": "archive",
};

export function classifyFile(fileName: string): string {
  const ext = fileName.slice(fileName.lastIndexOf(".")).toLowerCase();
  return CATEGORY_MAP[ext] ?? "other";
}
```

## 15.4 Bridge: Safe Destination Selection

```ts
export function getDestinationFolder(basePath: string, category: string): string {
  const folderName = {
    video: "Videos",
    audio: "Audio",
    image: "Images",
    document: "Documents",
    archive: "Archives",
    other: "Other",
  }[category];

  return `${basePath}/${folderName}`;
}
```

## 15.5 Bridge: Duplicate Resolution

```ts
export function resolveDuplicate(targetPath: string): string {
  if (!existsSync(targetPath)) return targetPath;

  const dir = path.dirname(targetPath);
  const ext = path.extname(targetPath);
  const base = path.basename(targetPath, ext);

  let index = 1;
  let candidate = "";
  do {
    candidate = path.join(dir, `${base} (${index})${ext}`);
    index += 1;
  } while (existsSync(candidate));

  return candidate;
}
```

## 15.6 Bridge: Emit Event

```ts
function emitEvent(ws: WebSocket, event: OrganizerEvent) {
  ws.send(JSON.stringify(event));
}
```

---

# 16. Security Model

The bridge must enforce the following rules:

* It only operates inside the selected folder tree.
* It rejects path traversal.
* It never deletes files in Version 1.
* It never overwrites existing files.
* It only performs allowed organization actions.
* It validates all incoming messages.
* It logs every operation.

Example path validation rule:

```ts
function isInsideBase(base: string, target: string): boolean {
  const normalizedBase = path.resolve(base);
  const normalizedTarget = path.resolve(target);
  return normalizedTarget.startsWith(normalizedBase);
}
```

---

# 17. Error Handling

The system should handle errors gracefully.

## Recoverable errors

* file already exists
* folder creation failure due to permission issue
* locked file
* unsupported file name
* transient read failure

## Fatal errors

* invalid session
* bridge unavailable
* base folder revoked
* filesystem access denied
* corrupted manifest

Every error must produce:

* a structured error object
* a human-readable message
* a log entry
* a visible UI state

---

# 18. Logging

The bridge should keep a clear operation log.

Example entries:

* Scan started
* Category folder created
* File moved
* Duplicate resolved
* Organization completed
* Organization failed

The frontend should render these entries in a live activity feed.

---

# 19. Scalability Strategy

This architecture is scalable because each concern is isolated.

## Why it scales

* recursive scan logic is separate from UI
* file classification is separate from file movement
* event emission is separate from state rendering
* file type mapping is centralized
* future rules can be added without changing the UI contract

## Future extensions supported by the same architecture

* persistent memory
* project profiles
* auto-watching new files
* custom rules
* rule presets
* cloud sync
* smart classification
* batch jobs
* plugin support

---

# 20. What We Do Not Build in Version 1

Version 1 must avoid unnecessary complexity.

Do not build:

* AI classification
* timeline/project editing
* browser-only state as source of truth
* cloud storage
* video editing
* file conversion
* OCR
* face recognition
* searchable database UI
* unnecessary setup screens
* progress percentage as the primary UX

Version 1 should do one thing:
organize a folder permanently, visibly, and safely.

---

# 21. Build and Deployment Model

## Frontend

* packaged as a web app or installed web shell
* communicates with local bridge
* renders live events

## Bridge

* installed locally
* runs in the background
* exposed only through localhost or equivalent local IPC
* no public network exposure

---

# 22. Testing Strategy

## Frontend tests

* render tests
* store tests
* event rendering tests
* connection state tests

## Bridge tests

* classification tests
* duplicate handling tests
* folder creation tests
* path safety tests
* scanning tests
* integration tests for move operations

## Integration tests

* select folder
* scan
* organize
* verify real filesystem result
* verify event stream
* verify duplicate behavior
* verify no overwrite on conflict

---

# 23. Engineering Rules

1. Never mutate state outside the store or bridge command layer.
2. Never move files without validating target scope.
3. Never overwrite files silently.
4. Never rely on browser memory as the source of truth.
5. Never show fake progress when real events are available.
6. Every action must be observable in logs or UI.
7. Every module must have one responsibility.

---

# 24. Summary

SortForge architecture is built around a simple idea:

* the user selects a folder
* the system scans it
* the system creates category folders
* the system moves files into them
* the UI shows each real action as it happens
* the result is permanent on the user’s computer

The foundation is intentionally deterministic and event-driven so it can later support richer features without requiring a rewrite.
