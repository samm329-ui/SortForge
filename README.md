# SortForge

A local file organizer that sorts messy folders into a clean, structured hierarchy with one click.

---

## What It Does

Select a folder, click **Organize**, and SortForge scans every file, creates category folders, and moves files permanently on your computer. No cloud. No virtual folders. Your real filesystem gets organized.

```
Before:                          After:
Project/                         Project/
├── clip1.mp4                    ├── Videos/
├── clip2.mp4                    │   ├── clip1.mp4
├── music.mp3                    │   └── clip2.mp4
├── logo.png                     ├── Audio/
├── document.pdf                 │   └── music.mp3
                                 ├── Images/
                                 │   └── logo.png
                                 └── Documents/
                                     └── document.pdf
```

## Quick Start

**Prerequisites:** [Node.js](https://nodejs.org) 18+ (includes npm)

**Option 1 — Double-click to launch:**

```
start.bat
```

This checks Node.js/npm, installs dependencies if needed, starts both servers, and opens the browser.

**Option 2 — Manual start (two terminals):**

```bash
# Terminal 1 — Bridge (backend)
cd apps/bridge
npm run dev

# Terminal 2 — Frontend (UI)
cd apps/web
npm run dev
```

Open http://localhost:3000 in your browser.

**To stop:**

```
stop.bat
```

## How It Works

1. Click **Browse** — a folder picker opens (shows your drives, Desktop, Downloads, etc.)
2. Navigate to the folder you want to organize
3. Click **Select Folder** — SortForge scans it
4. Review the scan summary (Videos, Audio, Images, Documents, Archives, Other)
5. Click **Organize** — folders are created and files are moved
6. Watch live as each file moves in real time via WebSocket streaming

## Architecture

```
┌─────────────────┐    HTTP/WS     ┌──────────────────┐    filesystem    ┌────────────┐
│  Frontend (UI)  │ ────────────── │  Bridge (Server) │ ────────────── │  Your Disk │
│  Next.js :3000  │                │  Node.js :43125  │                │            │
└─────────────────┘                └──────────────────┘                └────────────┘
```

- **Bridge** (`apps/bridge`) — Node.js/Express server that scans folders, classifies files, creates directories, moves files, and streams events via WebSocket
- **Frontend** (`apps/web`) — Next.js/React app with a visual folder browser, live organization tree, and activity feed
- **Shared** (`packages/shared`) — TypeScript types and Zod schemas used by both

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS, Zustand |
| Bridge | Node.js, Express 5, WebSocket (ws), Zod |
| Shared | Zod schemas, TypeScript types |

## Supported Categories

| Category | Extensions |
|----------|-----------|
| Videos | `.mp4`, `.mov`, `.webm`, `.avi`, `.mkv` |
| Audio | `.mp3`, `.wav`, `.flac`, `.aac`, `.ogg` |
| Images | `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.svg` |
| Documents | `.pdf`, `.doc`, `.docx`, `.txt`, `.md` |
| Archives | `.zip`, `.rar`, `.7z`, `.tar`, `.gz` |
| Other | Everything else |

## Project Structure

```
SortForge/
├── apps/
│   ├── web/              # Next.js frontend
│   │   └── src/
│   │       ├── components/   # React components (FolderPickerModal, EventTree, ActivityFeed...)
│   │       ├── lib/          # Bridge client, utilities
│   │       ├── store/        # Zustand state management
│   │       └── hooks/        # React hooks
│   └── bridge/           # Local file organization server
│       └── src/
│           ├── ipc/          # HTTP/WebSocket server
│           ├── scanner/      # Directory scanning, file classification
│           ├── organizer/    # Plan building, file movement, duplicate resolution
│           └── utils/        # Path safety, naming utilities
├── packages/
│   └── shared/           # Shared types and Zod schemas
├── start.bat             # Launch everything (double-click)
├── stop.bat              # Stop both servers
├── PRD.md                # Product requirements
├── TAD.md                # Technical architecture
└── README.md
```

## API Endpoints (Bridge)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/list-dirs?path=` | List drives, quick-access folders, or subdirectories |
| `POST` | `/scan` | Scan a folder and return file categories |
| `POST` | `/organize` | Start organizing files (streams events via WebSocket) |
| `WS` | `ws://localhost:43125/events` | Real-time organization events |

## Scripts

| Command | Description |
|---------|-------------|
| `start.bat` | Launch everything (installs deps, starts servers, opens browser) |
| `stop.bat` | Stop both servers |
| `npm run dev:bridge` | Start bridge only |
| `npm run dev:web` | Start frontend only |
| `npm run build:bridge` | Build bridge for production |
| `npm run build:web` | Build frontend for production |
| `npm run test:bridge` | Run bridge tests |
| `npm run test:web` | Run frontend tests |
| `npm run typecheck` | Type check all packages |

## License

ISC
