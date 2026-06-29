"use client";
import { ScanResult } from "@/types/organizer";

interface ScanSummaryProps {
  scanResult: ScanResult | null;
}

export function ScanSummary({ scanResult }: ScanSummaryProps) {
  if (!scanResult) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-800 p-4">
        <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-gray-100">
          Scan Summary
        </h3>
        <p className="text-gray-500 dark:text-gray-400 italic">No scan results yet.</p>
      </div>
    );
  }

  const sortedCategories = Object.entries(scanResult.categorySummary).sort((a, b) => b[1] - a[1]);
  const totalFiles = scanResult.totalFiles;

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-800 p-4">
      <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-gray-100">
        Scan Summary
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
        <div className="bg-zinc-50 dark:bg-zinc-800 rounded p-2">
          <div className="font-medium text-gray-700 dark:text-gray-300">Total Files</div>
          <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {totalFiles}
          </div>
        </div>
        {sortedCategories.map(([category, count]) => {
          const categoryColors = {
            video: "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
            audio: "bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300",
            image: "bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300",
            document: "bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300",
            archive: "bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300",
            other: "bg-gray-50 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300",
          };

          return (
            <div key={category} className={`rounded p-2 ${categoryColors[category as keyof typeof categoryColors] || "bg-gray-50 dark:bg-gray-900/30"}`}>
              <div className="font-medium capitalize text-xs">
                {category}
              </div>
              <div className="text-lg font-bold">
                {count}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
        Scanned: {scanResult.folderPath}
      </div>
    </div>
  );
}