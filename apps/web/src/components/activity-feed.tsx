import { OrganizerEvent } from "@/types/organizer";

function renderActivityMessage(e: OrganizerEvent): string {
  let message = "Unknown event";
  switch (e.type) {
    case "job-started":
      message = "Scan started";
      break;
    case "folder-created":
      message = `Created ${e.payload.folderName || "folder"}`;
      break;
    case "file-move-started":
      message = `Moving ${e.payload.fileName || "file"}`;
      break;
    case "file-move-completed":
      message = `Moved ${e.payload.fileName || "file"}`;
      break;
    case "file-skipped":
      message = `Skipped ${e.payload.fileName || "file"}`;
      break;
    case "duplicate-resolved":
      message = `Renamed ${e.payload.originalName || "file"}`;
      break;
    case "job-completed":
      message = `Organization completed (${e.payload.filesOrganized || 0} files)`;
      break;
    case "job-failed":
      message = `Organization failed: ${e.payload.error || "Error"}`;
      break;
  }
  return message;
}

function ActivityFeedList({ events }: { events: OrganizerEvent[] }): JSX.Element {
  return (
    <div className="font-mono text-sm max-h-64 overflow-y-auto space-y-1">
      {events.length === 0
        ? <p className="text-gray-500 dark:text-gray-400 italic">No activity yet.</p>
        : events.map((e, i) => {
            const time = new Date(e.timestamp).toLocaleTimeString();
            const message = renderActivityMessage(e);
            return (
              <div key={`${e.jobId}-${i}`} className="flex items-start gap-2">
                <span className="text-gray-400 text-xs">{time}</span>
                <span className="text-gray-700 dark:text-gray-300">• {message}</span>
              </div>
            );
          })}
    </div>
  );
}

export function ActivityFeed({ events }: { events: OrganizerEvent[] }) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-800 p-4">
      <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-gray-100">
        Activity Log
      </h3>
      <ActivityFeedList events={events} />
    </div>
  );
}
