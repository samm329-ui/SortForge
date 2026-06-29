import { JobResult, OrganizerEvent } from "@/types/organizer";

interface SummaryPanelProps {
  events: OrganizerEvent[];
  completedJob?: JobResult | null;
}

export function SummaryPanel({ events, completedJob }: SummaryPanelProps) {
  if (events.length === 0 && !completedJob) {
    return null;
  }

  const jobCompleted = events.find((e) => e.type === "job-completed")?.payload as JobResult | undefined;
  const filesOrganized = completedJob?.filesOrganized || jobCompleted?.filesOrganized || events.filter((e) => e.type === "file-move-completed").length;
  const foldersCreated = completedJob?.foldersCreated || jobCompleted?.foldersCreated || events.filter((e) => e.type === "folder-created").length;
  const filesSkipped = completedJob?.filesSkipped || jobCompleted?.filesSkipped || events.filter((e) => e.type === "file-skipped").length;
  const duplicatesResolved = completedJob?.duplicatesResolved || jobCompleted?.duplicatesResolved || events.filter((e) => e.type === "duplicate-resolved").length;

  const jobEndTime = events.find((e) => e.type === "job-completed")?.timestamp;
  const jobStartTime = events.find((e) => e.type === "job-started")?.timestamp;
  const duration = jobEndTime && jobStartTime ? Math.round((jobEndTime - jobStartTime) / 1000) : 0;

  const getStatusColor = () => {
    if (completedJob || jobCompleted) return "text-green-600 dark:text-green-400";
    const failed = events.some((e) => e.type === "job-failed");
    if (failed) return "text-red-600 dark:text-red-400";
    return "text-yellow-600 dark:text-yellow-400";
  };

  const getStatusText = () => {
    if (completedJob || jobCompleted) return "Completed";
    const failed = events.some((e) => e.type === "job-failed");
    if (failed) return "Failed";
    return "In Progress";
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-800 p-4">
      <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-gray-100">
        Organization Summary
      </h3>
      <div className={`grid grid-cols-2 gap-3 text-sm mb-3 ${getStatusColor()}` }>
        <div>
          <div className="font-medium">Status</div>
          <div className="text-xl">
            {getStatusText()}
          </div>
        </div>
        <div>
          <div className="font-medium">Duration</div>
          <div className="text-xl">{duration}s</div>
        </div>
        <div>
          <div className="font-medium">Files Organized</div>
          <div className="text-xl">{filesOrganized}</div>
        </div>
        <div>
          <div className="font-medium">Folders Created</div>
          <div className="text-xl">{foldersCreated}</div>
        </div>
        <div>
          <div className="font-medium">Skipped</div>
          <div className="text-xl">{filesSkipped}</div>
        </div>
        <div>
          <div className="font-medium">Duplicates</div>
          <div className="text-xl">{duplicatesResolved}</div>
        </div>
      </div>
      {(completedJob?.errors?.length > 0 || jobCompleted?.errors?.length > 0) && (
        <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/30 rounded border border-red-200 dark:border-red-800">
          <div className="font-medium text-red-800 dark:text-red-200 text-sm">
            Errors
          </div>
          <ul className="text-xs text-red-700 dark:text-red-300 mt-1 list-disc list-inside">
            {(completedJob?.errors || jobCompleted?.errors || []).map((err: string, i: number) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}