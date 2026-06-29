"use client";
import { useState } from "react";

export function FolderPicker({ onFolderSelect }: { onFolderSelect?: (path: string) => void }) {
  const [folder, setFolder] = useState<string>("");
  const [error, setError] = useState<string>("");

  async function selectFolder() {
    setError("");

    // Try File System Access API (Chrome, Edge)
    if ("showDirectoryPicker" in window) {
      try {
        const handle = await window.showDirectoryPicker({ mode: "read" });
        // File System Access API doesn't expose full path, so we ask the user
        // Fall through to text input fallback
      } catch {
        // User cancelled or API failed, fall through
      }
    }

    // Fallback: prompt user to type the path
    const input = prompt("Enter the full folder path to organize:", folder || "D:\\");
    if (input && input.trim()) {
      setFolder(input.trim());
      onFolderSelect?.(input.trim());
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        Folder to Organize
      </label>
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <input
          type="text"
          value={folder}
          onChange={(e) => {
            setFolder(e.target.value);
            onFolderSelect?.(e.target.value);
          }}
          placeholder="Type or paste a folder path (e.g. D:\Projects\MyFolder)"
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
        />
        <button
          onClick={selectFolder}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors whitespace-nowrap"
        >
          Browse
        </button>
      </div>
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
}
