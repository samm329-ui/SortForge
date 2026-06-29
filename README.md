<div align="center">

# ⚡ SortForge

### **One-click local file organizer that permanently sorts messy folders into clean, structured hierarchies.**

---

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-ISC-green)
![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey)
![Status](https://img.shields.io/badge/status-active-success)

[![GitHub stars](https://img.shields.io/github/stars/samm329-ui/SortForge?style=social)](https://github.com/samm329-ui/SortForge)
[![GitHub forks](https://img.shields.io/github/forks/samm329-ui/SortForge?style=social)](https://github.com/samm329-ui/SortForge)
[![GitHub issues](https://img.shields.io/github/issues/samm329-ui/SortForge)](https://github.com/samm329-ui/SortForge/issues)

---

<br />

**No cloud. No virtual folders. Your real filesystem gets organized — permanently.**

<br />

</div>

---

## 🎯 What It Does

Select a folder, click **Organize**, and SortForge scans every file, creates category folders, and moves files into their correct locations — directly on your computer.

```
Before:                            After:
─────────                          ──────
Project/                           Project/
├── clip1.mp4                      ├── Videos/
├── clip2.mp4                      │   ├── clip1.mp4
├── music.mp3                      │   └── clip2.mp4
├── logo.png                       ├── Audio/
├── document.pdf                   │   └── music.mp3
├── photo.jpg                      ├── Images/
├── notes.txt                      │   ├── logo.png
├── backup.zip                     │   └── photo.jpg
└── song.flac                      ├── Documents/
                                   │   ├── document.pdf
                                   │   └── notes.txt
                                   ├── Archives/
                                   │   └── backup.zip
                                   └── Audio/
                                       └── song.flac
```

---

## 🚀 Quick Start

### Prerequisites

| Requirement | Version | Link |
|:-----------|:-------:|:----:|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| npm | (included) | — |

### Option 1 — Double-click to launch

```
start.bat
```

Checks Node.js/npm, installs dependencies if needed, starts both servers, and opens the browser automatically.

### Option 2 — Manual start (two terminals)

```bash
# Terminal 1 — Bridge (backend)
cd apps/bridge
npm run dev

# Terminal 2 — Frontend (UI)
cd apps/web
npm run dev
```

Then open **http://localhost:3000** in your browser.

### To stop

```
stop.bat
```

---

## 🔄 How It Works

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│  1. Click Browse        → Folder picker opens (drives, quick       │
│                             access, visual navigation)               │
│  2. Navigate & Select   → Choose any folder on your computer       │
│  3. Scan                → SortForge scans every file recursively    │
│  4. Review Summary      → See file counts by category               │
│  5. Click Organize      → Folders created, files moved             │
│  6. Watch Live          → Real-time folder tree + activity feed     │
│  7. Done                → Completion summary with stats             │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🏗️ Architecture

```
┌──────────────────────┐    HTTP/WS     ┌──────────────────────┐    Filesystem    ┌──────────────┐
│                      │                │                      │                  │              │
│   Frontend (UI)      │ ────────────── │   Bridge (Server)    │ ────────────── │  Your Disk   │
│   Next.js :3000      │                │   Node.js :43125     │                  │              │
│                      │                │                      │                  │              │
│   ┌──────────────┐   │                │   ┌──────────────┐   │                  │              │
│   │ FolderPicker │   │   GET /scan    │   │   Scanner    │   │  Recursive walk  │              │
│   │ Modal        │   │ ──────────────▶│   │   + Classify │◀──│──────────────────│              │
│   └──────────────┘   │                │   └──────────────┘   │                  │              │
│                      │   POST /organize                       │                  │              │
│   ┌──────────────┐   │ ──────────────▶┌──────────────────┐   │  Create folders  │              │
│   │ Event Tree   │◀──│ ◀──────────── │ │  Planner +      │───│────────────────▶│              │
│   │ View         │   │   WS events   │ │  Executor       │   │  Move files     │              │
│   └──────────────┘   │               └──────────────────┘   │                  │              │
│                      │                                       │                  │              │
│   ┌──────────────┐   │   WS events   ┌──────────────────┐   │                  │              │
│   │ Activity     │◀──│ ◀──────────── │ WebSocket Server │   │                  │              │
│   │ Feed         │   │               │ (real-time)      │   │                  │              │
│   └──────────────┘   │               └──────────────────┘   │                  │              │
│                      │                                       │                  │              │
└──────────────────────┘                                       └──────────────────┘──────────────┘
```

### Communication Flow

```
Browser ──HTTP POST──▶ Bridge ──filesystem──▶ Disk
Browser ◀──HTTP 202── Bridge (organization started)
Browser ◀──WS events── Bridge (real-time progress)
```

---

## 📦 Tech Stack

<table>
<tr><th>Layer</th><th>Technology</th><th>Purpose</th></tr>
<tr><td><b>Frontend</b></td><td>Next.js 16</td><td>React framework, SSR, routing</td></tr>
<tr><td><b>UI Library</b></td><td>React 19</td><td>Component rendering</td></tr>
<tr><td><b>Language</b></td><td>TypeScript 5/6</td><td>Type safety across all packages</td></tr>
<tr><td><b>Styling</b></td><td>Tailwind CSS 4</td><td>Utility-first CSS</td></tr>
<tr><td><b>State</b></td><td>Zustand 5</td><td>Lightweight global state</td></tr>
<tr><td><b>Icons</b></td><td>Lucide React</td><td>Icon library</td></tr>
<tr><td><b>Animations</b></td><td>Framer Motion</td><td>UI micro-animations</td></tr>
<tr><td><b>Data Fetching</b></td><td>TanStack Query 5</td><td>Async operations, caching</td></tr>
<tr><td><b>Backend</b></td><td>Node.js + Express 5</td><td>HTTP server, API endpoints</td></tr>
<tr><td><b>WebSocket</b></td><td>ws 8</td><td>Real-time event streaming</td></tr>
<tr><td><b>Validation</b></td><td>Zod 4</td><td>Schema validation (shared)</td></tr>
<tr><td><b>Testing</b></td><td>Jest 30 + Vitest</td><td>Unit tests (bridge + web)</td></tr>
<tr><td><b>Dev Server</b></td><td>tsx</td><td>TypeScript execution for bridge</td></tr>
</table>

---

## 📁 Project Structure

```
SortForge/
├── apps/
│   ├── web/                          # Next.js frontend
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── layout.tsx        # Root layout (Geist font, metadata)
│   │   │   │   ├── page.tsx          # Entry page → OrganizerScreen
│   │   │   │   ├── globals.css       # Tailwind directives + global styles
│   │   │   │   └── favicon.ico       # Application favicon
│   │   │   ├── components/
│   │   │   │   ├── organizer-screen.tsx   # Main screen composing all UI
│   │   │   │   ├── folder-picker-modal.tsx # File Explorer-style modal
│   │   │   │   ├── folder-picker.tsx      # Basic folder picker
│   │   │   │   ├── folder-browser.tsx     # Inline folder browser
│   │   │   │   ├── scan-summary.tsx       # Category count display
│   │   │   │   ├── organize-button.tsx    # Organize trigger button
│   │   │   │   ├── event-tree.tsx         # Live folder tree visualization
│   │   │   │   ├── activity-feed.tsx      # Real-time event log
│   │   │   │   ├── summary-panel.tsx      # Completion summary stats
│   │   │   │   └── index.ts              # Barrel export
│   │   │   ├── hooks/
│   │   │   │   └── use-bridge-connection.ts # Health check polling (5s)
│   │   │   ├── lib/
│   │   │   │   └── bridge-client.ts    # HTTP/WS client wrapper
│   │   │   ├── store/
│   │   │   │   └── organizer-store.ts  # Zustand global state
│   │   │   └── types/
│   │   │       └── organizer.ts        # TypeScript interfaces
│   │   ├── package.json               # Next.js + React dependencies
│   │   ├── tsconfig.json              # TypeScript config
│   │   ├── next.config.ts             # Next.js config
│   │   ├── postcss.config.mjs         # PostCSS + Tailwind
│   │   └── eslint.config.mjs          # ESLint config
│   │
│   └── bridge/                        # Node.js file organizer server
│       ├── src/
│       │   ├── main.ts                # Entry point, starts server
│       │   ├── ipc/
│       │   │   ├── server.ts          # HTTP + WebSocket server
│       │   │   └── index.ts           # Barrel export
│       │   ├── scanner/
│       │   │   ├── walk.ts            # Recursive directory scanner
│       │   │   ├── classify.ts        # File extension → category mapper
│       │   │   └── index.ts           # Barrel export
│       │   ├── organizer/
│       │   │   ├── planner.ts         # Builds operation plan from scan
│       │   │   ├── executor.ts        # Executes plan, moves files, emits events
│       │   │   └── index.ts           # Barrel export
│       │   ├── utils/
│       │   │   ├── path-utils.ts      # Path traversal safety, relative paths
│       │   │   ├── fs-utils.ts        # Filesystem helpers (exists, move, ensure)
│       │   │   ├── name-utils.ts      # Duplicate filename resolution
│       │   │   └── index.ts           # Barrel export
│       │   ├── errors/
│       │   │   ├── organizer-error.ts # Typed error classes
│       │   │   └── index.ts           # Barrel export
│       │   ├── config/
│       │   │   ├── defaults.ts        # Port, WS path, CORS, max file size
│       │   │   └── index.ts           # Barrel export
│       │   └── models/
│       │       └── index.ts           # Model types
│       ├── dist/                      # Compiled output (committed)
│       ├── package.json               # Express, ws, zod dependencies
│       └── tsconfig.json              # TypeScript config (ES2022, commonjs)
│
├── packages/
│   └── shared/                        # Shared types + Zod schemas
│       ├── src/
│       │   └── index.ts              # All shared schemas and types
│       ├── package.json               # Zod dependency
│       └── tsconfig.json              # TypeScript config
│
├── start.bat                          # One-click launcher
├── stop.bat                           # Server stopper
├── PRD.md                             # Product Requirements Document
├── TAD.md                             # Technical Architecture Document
├── PAUSE_REPORT.md                    # Development status report
├── README.md                          # This file
└── .gitignore                         # Git ignore rules
```

---

## 🔌 API Endpoints (Bridge Server)

<table>
<tr><th>Method</th><th>Endpoint</th><th>Description</th><th>Request</th><th>Response</th></tr>
<tr><td><code>GET</code></td><td><code>/health</code></td><td>Health check</td><td>—</td><td><code>{ "status": "ok", "timestamp": ... }</code></td></tr>
<tr><td><code>GET</code></td><td><code>/list-dirs?path=</code></td><td>List drives, quick-access folders, or subdirectories</td><td>Query: <code>path</code> (or <code>__root__</code>)</td><td><code>{ currentPath, parentPath, isRoot, separator, drives, quickAccess, directories }</code></td></tr>
<tr><td><code>POST</code></td><td><code>/scan</code></td><td>Scan a folder recursively, classify files by extension</td><td><code>{ "folderPath": "..." }</code></td><td><code>{ folderPath, files[], categorySummary, totalFiles }</code></td></tr>
<tr><td><code>POST</code></td><td><code>/organize</code></td><td>Start organizing files (async, streams events via WS)</td><td><code>{ "folderPath": "..." }</code></td><td><code>202 { message, folderPath, totalFiles }</code></td></tr>
<tr><td><code>WS</code></td><td><code>ws://localhost:43125/events</code></td><td>Real-time organization events</td><td>—</td><td>Stream of <code>OrganizerEvent</code> objects</td></tr>
</table>

### WebSocket Event Types

| Event Type | Payload Fields | Description |
|:-----------|:---------------|:------------|
| `job-started` | `folderPath`, `totalOperations` | Organization job has begun |
| `folder-created` | `path`, `folderName` | A category folder was created |
| `file-move-started` | `sourcePath`, `targetPath` | File move operation began |
| `file-move-completed` | `sourcePath`, `targetPath`, `fileName` | File successfully moved |
| `file-skipped` | `sourcePath`, `reason` | File was skipped (already in correct folder) |
| `duplicate-resolved` | `originalPath`, `resolvedPath`, `fileName` | Duplicate filename resolved with `(1)`, `(2)`, etc. |
| `job-completed` | `filesOrganized`, `foldersCreated`, `filesSkipped`, `duplicatesResolved`, `duration`, `errors` | Job finished successfully |
| `job-failed` | `error` | Job failed with error |

---

## 📂 Supported File Categories

<table>
<tr><th>Category</th><th>Destination Folder</th><th>Extensions</th></tr>
<tr><td>🎬 <b>Videos</b></td><td><code>Videos/</code></td><td><code>.mp4 .mov .webm .avi .mkv .flv .wmv .m4v .mpg .mpeg</code></td></tr>
<tr><td>🎵 <b>Audio</b></td><td><code>Audio/</code></td><td><code>.mp3 .wav .flac .ogg .aac .wma .m4a .opus</code></td></tr>
<tr><td>🖼️ <b>Images</b></td><td><code>Images/</code></td><td><code>.png .jpg .jpeg .webp .gif .svg .bmp .tiff .tif .ico .heic .heif</code></td></tr>
<tr><td>📄 <b>Documents</b></td><td><code>Documents/</code></td><td><code>.pdf .doc .docx .txt .rtf .odt .xls .xlsx .ppt .pptx .csv .md</code></td></tr>
<tr><td>📦 <b>Archives</b></td><td><code>Archives/</code></td><td><code>.zip .rar .7z .tar .gz .bz2 .xz</code></td></tr>
<tr><td>❓ <b>Other</b></td><td><code>Other/</code></td><td>Everything else</td></tr>
</table>

**Total: 55+ file extensions recognized across 6 categories.**

---

## 🧩 Frontend Components

<table>
<tr><th>Component</th><th>File</th><th>Description</th></tr>
<tr><td><b>OrganizerScreen</b></td><td><code>organize-screen.tsx</code></td><td>Main composition — assembles all UI sections, manages scan/organize flow, handles WebSocket subscription</td></tr>
<tr><td><b>FolderPickerModal</b></td><td><code>folder-picker-modal.tsx</code></td><td>File Explorer-style modal with drives sidebar, quick-access folders (Desktop, Downloads, Documents, Pictures, Music, Videos), visual directory navigation, path input bar, back/up/home buttons</td></tr>
<tr><td><b>FolderBrowser</b></td><td><code>folder-browser.tsx</code></td><td>Inline folder browser (alternative to modal) with drive detection and directory listing</td></tr>
<tr><td><b>ScanSummary</b></td><td><code>scan-summary.tsx</code></td><td>Displays file counts per category in a color-coded grid (blue=video, green=audio, purple=image, orange=document, red=archive, gray=other)</td></tr>
<tr><td><b>OrganizeButton</b></td><td><code>organize-button.tsx</code></td><td>Green action button with loading state — sends POST to bridge, triggers organization</td></tr>
<tr><td><b>EventTreeView</b></td><td><code>event-tree.tsx</code></td><td>Live folder tree visualization — shows folders being created and files being placed in real-time as WebSocket events arrive</td></tr>
<tr><td><b>ActivityFeed</b></td><td><code>activity-feed.tsx</code></td><td>Scrollable event log with timestamps — every action (create, move, skip, duplicate, complete) displayed in plain language</td></tr>
<tr><td><b>SummaryPanel</b></td><td><code>summary-panel.tsx</code></td><td>Completion statistics — status, duration, files organized, folders created, skipped, duplicates resolved, errors list</td></tr>
</table>

---

## ⚙️ Bridge Modules

<table>
<tr><th>Module</th><th>File</th><th>Responsibilities</th></tr>
<tr><td><b>Server</b></td><td><code>ipc/server.ts</code></td><td>HTTP server (Express-style), CORS handling, route dispatch, WebSocket upgrade, client broadcasting</td></tr>
<tr><td><b>Scanner</b></td><td><code>scanner/walk.ts</code></td><td>Recursive directory traversal, file stat collection, UUID generation, category summary building, skips <code>.sortforge</code> folder</td></tr>
<tr><td><b>Classifier</b></td><td><code>scanner/classify.ts</code></td><td>Extension-to-category mapping (55+ extensions), destination folder name resolution</td></tr>
<tr><td><b>Planner</b></td><td><code>organizer/planner.ts</code></td><td>Builds operation plan: determines folders to create, files to move, files to skip (already in correct folder)</td></tr>
<tr><td><b>Executor</b></td><td><code>organizer/executor.ts</code></td><td>3-phase execution: (1) create folders, (2) move files with duplicate resolution, (3) handle skips — emits events for every action</td></tr>
<tr><td><b>Path Utils</b></td><td><code>utils/path-utils.ts</code></td><td>Path traversal prevention (<code>isInsideBase</code>), relative path computation, extension extraction</td></tr>
<tr><td><b>FS Utils</b></td><td><code>utils/fs-utils.ts</code></td><td>Filesystem helpers: <code>pathExists</code>, <code>isDirectory</code>, <code>isFile</code>, <code>ensureDir</code>, <code>moveFile</code>, <code>getFileSize</code>, <code>getFileTimestamps</code></td></tr>
<tr><td><b>Name Utils</b></td><td><code>utils/name-utils.ts</code></td><td>Duplicate filename resolution: appends <code>(1)</code>, <code>(2)</code>, etc. until unique</td></tr>
<tr><td><b>Errors</b></td><td><code>errors/organizer-error.ts</code></td><td>Typed error classes: <code>invalidSession</code>, <code>bridgeUnavailable</code>, <code>folderAccessDenied</code>, <code>pathTraversalRejected</code>, <code>fileAlreadyExists</code>, <code>folderCreationFailed</code>, <code>fileMoveFailed</code>, <code>fileLocked</code></td></tr>
<tr><td><b>Config</b></td><td><code>config/defaults.ts</code></td><td>Port (43125), WebSocket path (<code>/events</code>), CORS origin (<code>*</code>), max file size (10GB)</td></tr>
</table>

---

## 🗃️ Shared Package (`packages/shared`)

Provides Zod schemas and TypeScript types used by both frontend and bridge:

| Schema/Type | Purpose |
|:------------|:--------|
| `FileCategorySchema` | Enum: `video`, `audio`, `image`, `document`, `archive`, `other` |
| `CATEGORY_FOLDER_NAMES` | Maps categories to folder names (`video` → `Videos`, etc.) |
| `FileNodeSchema` | File metadata: id, name, extension, paths, category, size, timestamps, status |
| `FolderNodeSchema` | Recursive folder tree: id, name, path, children (folders + files), status |
| `OrganizeOperationSchema` | Operation: create-folder, move-file, rename-file, skip-file |
| `OrganizerEventSchema` | WebSocket event: type, jobId, timestamp, payload |
| `ScanResultSchema` | Scan output: folderPath, files[], categorySummary, totalFiles |
| `OrganizeRequestSchema` | Request body for `/organize` |
| `ScanRequestSchema` | Request body for `/scan` |
| `JobStatusSchema` | Job state: idle, scanning, organizing, completed, failed |
| `JobResultSchema` | Final result: jobId, status, filesOrganized, foldersCreated, filesSkipped, duplicatesResolved, errors, duration |

---

## 🛡️ Security Model

| Rule | Implementation |
|:-----|:---------------|
| **Path traversal prevention** | `isInsideBase()` — normalized path comparison ensures target stays inside selected folder |
| **No overwrites** | `resolveDuplicate()` — appends `(1)`, `(2)`, etc. until unique filename found |
| **No deletions** | Version 1 only moves files, never deletes |
| **Scope validation** | Bridge only operates inside the selected folder tree |
| **Hidden folder skip** | Scanner skips `.sortforge` metadata directory |
| **CORS enabled** | Bridge allows all origins for local development |
| **No network exposure** | Bridge binds to localhost only (port 43125) |

---

## 📊 Organization Pipeline

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│  Select     │────▶│  Recursive  │────▶│  Classify    │────▶│  Build Plan  │
│  Folder     │     │  Scan       │     │  by Extension│     │  (operations)│
└─────────────┘     └─────────────┘     └──────────────┘     └──────┬───────┘
                                                                    │
                                                                    ▼
┌─────────────┐     ┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│  Job        │◀────│  Emit       │◀────│  Move Files  │◀────│  Create      │
│  Complete   │     │  Events     │     │  (dedup)     │     │  Folders     │
└─────────────┘     └──────┬──────┘     └──────────────┘     └──────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │  Live UI     │
                    │  Update      │
                    └──────────────┘
```

### Execution Phases

| Phase | Action | Events Emitted |
|:------|:-------|:---------------|
| **Phase 1** | Create category folders (`mkdir -p`) | `folder-created` for each |
| **Phase 2** | Move files one-by-one (`renameSync`) | `file-move-started`, `file-move-completed` (or `duplicate-resolved` if conflict) |
| **Phase 3** | Skip already-correct files | `file-skipped` for each |
| **Final** | Emit completion | `job-completed` with stats |

---

## ⚡ Frontend State Management

Zustand store (`organizer-store.ts`) manages:

| State | Type | Description |
|:------|:-----|:------------|
| `folderPath` | `string` | Currently selected folder |
| `connected` | `boolean` | Bridge health status |
| `scanResult` | `ScanResult \| null` | Last scan results |
| `jobStatus` | `JobStatus` | idle → scanning → organizing → completed/failed |
| `jobId` | `string \| null` | Active job identifier |
| `events` | `OrganizerEvent[]` | All received WebSocket events |
| `tree` | `Map<string, FileNode>` | File status tracking map |
| `error` | `string \| null` | Current error message |
| `duration` | `number` | Job duration in ms |

---

## 📜 Scripts

<table>
<tr><th>Command</th><th>Location</th><th>Description</th></tr>
<tr><td><code>start.bat</code></td><td>Root</td><td>One-click launcher — checks deps, installs, starts servers, opens browser</td></tr>
<tr><td><code>stop.bat</code></td><td>Root</td><td>Kills processes on ports 43125 and 3000, stops named windows</td></tr>
<tr><td><code>npm run dev</code></td><td><code>apps/bridge</code></td><td>Start bridge in dev mode (tsx watch)</td></tr>
<tr><td><code>npm run build</code></td><td><code>apps/bridge</code></td><td>Compile TypeScript to <code>dist/</code></td></tr>
<tr><td><code>npm start</code></td><td><code>apps/bridge</code></td><td>Run compiled bridge</td></tr>
<tr><td><code>npm test</code></td><td><code>apps/bridge</code></td><td>Run Jest tests</td></tr>
<tr><td><code>npm run typecheck</code></td><td><code>apps/bridge</code></td><td>TypeScript type checking (no emit)</td></tr>
<tr><td><code>npm run dev</code></td><td><code>apps/web</code></td><td>Start Next.js dev server</td></tr>
<tr><td><code>npm run build</code></td><td><code>apps/web</code></td><td>Production build</td></tr>
<tr><td><code>npm run lint</code></td><td><code>apps/web</code></td><td>ESLint checks</td></tr>
<tr><td><code>npm run build</code></td><td><code>packages/shared</code></td><td>Compile shared types</td></tr>
<tr><td><code>npm run typecheck</code></td><td><code>packages/shared</code></td><td>Type check shared package</td></tr>
</table>

---

## 🧪 Testing

<table>
<tr><th>Package</th><th>Framework</th><th>Test Files</th><th>What's Tested</th></tr>
<tr><td><code>apps/bridge</code></td><td>Jest 30 + ts-jest</td><td><code>*.test.ts</code></td><td>Scanner, classifier, planner, executor, path utils, name utils, server</td></tr>
<tr><td><code>apps/web</code></td><td>Vitest + @testing-library/react</td><td>—</td><td>Component rendering, store logic</td></tr>
</table>

### Running Tests

```bash
# Bridge tests
cd apps/bridge
npm test

# Bridge type check
npm run typecheck

# Web lint
cd apps/web
npm run lint
```

---

## 🧠 Domain Model

### FileCategory

```typescript
type FileCategory = "video" | "audio" | "image" | "document" | "archive" | "other";
```

### FileNode

```typescript
interface FileNode {
  id: string;              // UUID
  name: string;            // filename with extension
  extension: string;       // .mp4, .pdf, etc.
  absolutePath: string;    // full path on disk
  relativePath: string;    // path relative to scan root
  category: FileCategory;
  size: number;            // bytes
  createdAt: string;       // ISO timestamp
  modifiedAt: string;      // ISO timestamp
  status: "pending" | "moving" | "done" | "skipped" | "error";
}
```

### FolderNode

```typescript
interface FolderNode {
  id: string;
  name: string;
  relativePath: string;
  children: Array<FolderNode | FileNode>;
  status: "pending" | "creating" | "created" | "error";
}
```

### OrganizerEvent

```typescript
interface OrganizerEvent {
  type:
    | "job-started"
    | "folder-created"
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

### JobResult

```typescript
interface JobResult {
  jobId: string;
  status: JobStatus;
  filesOrganized: number;
  foldersCreated: number;
  filesSkipped: number;
  duplicatesResolved: number;
  errors: string[];
  duration: number;          // milliseconds
}
```

---

## 🔧 Configuration

### Bridge Config (`config/defaults.ts`)

| Setting | Value | Description |
|:--------|:------|:------------|
| `PORT` | `43125` | HTTP/WebSocket server port |
| `WS_PATH` | `/events` | WebSocket endpoint path |
| `CORS_ORIGIN` | `*` | CORS allowed origins |
| `MAX_FILE_SIZE` | `10 GB` | Maximum file size limit |

### TypeScript Configs

| Package | Target | Module | Strict |
|:--------|:-------|:-------|:-------|
| `apps/bridge` | ES2022 | CommonJS | Yes |
| `apps/web` | ES2017 | ESNext | Yes |
| `packages/shared` | ES2022 | CommonJS | Yes |

---

## 🎨 UI Features

| Feature | Implementation |
|:--------|:---------------|
| **Dark/Light mode** | Tailwind `dark:` class variants on all components |
| **Responsive layout** | Mobile-first with `sm:` breakpoints |
| **Visual folder picker** | Drives sidebar, quick-access grid, folder list, path input |
| **Quick Access icons** | Custom SVG icons per folder type (Desktop, Downloads, Documents, Pictures, Music, Videos) |
| **Color-coded categories** | Blue (video), Green (audio), Purple (image), Orange (document), Red (archive), Gray (other) |
| **Live tree animation** | Folders and files appear in real-time as events arrive |
| **Activity feed** | Timestamped log with scroll, auto-scroll support |
| **Loading states** | Spinner during scan, button state changes during organize |
| **Error display** | Red alert box with error message |
| **Back/Up navigation** | Folder picker supports back button, up button, home button |
| **Path input** | Type any path and press Enter to navigate directly |

---

## 🚧 Non-Goals (Version 1)

The following are intentionally **out of scope**:

- ❌ AI categorization / face detection / scene recognition
- ❌ Video editing / media conversion
- ❌ Timeline / project management
- ❌ Cloud synchronization / team collaboration
- ❌ Metadata editing / asset tagging
- ❌ Search engine / user accounts
- ❌ Duplicate cleanup (files are never deleted)
- ❌ Browser-only state as source of truth

---

## 🗺️ Future Vision

Potential features for future versions:

- ✅ Continuous folder monitoring (file watcher)
- ✅ Custom organization rules
- ✅ Project memory / manifest
- ✅ Smart media classification
- ✅ Metadata indexing
- ✅ Asset management dashboard
- ✅ Video editor integration
- ✅ Cross-device synchronization
- ✅ Plugin support

---

## 📋 Development Rules

1. Never mutate state outside the store or bridge command layer
2. Never move files without validating target scope
3. Never overwrite files silently
4. Never rely on browser memory as the source of truth
5. Never show fake progress when real events are available
6. Every action must be observable in logs or UI
7. Every module must have one responsibility

---

## 👥 Target Users

- Video editors
- Content creators
- YouTubers
- Freelancers
- Social media managers
- Photographers
- Students
- Anyone with messy folders

---

## 📄 License

**ISC**

---

<div align="center">

**Built with ❤️ using Next.js, Node.js, React, TypeScript, Tailwind CSS, Zustand, Express, WebSocket, and Zod.**

</div>
