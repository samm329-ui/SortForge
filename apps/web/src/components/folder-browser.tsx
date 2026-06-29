"use client";
import { useState, useEffect, useCallback } from "react";
import { createBridgeClient, type DirListing } from "@/lib/bridge-client";

interface FolderBrowserProps {
  onFolderSelect: (path: string) => void;
  selectedPath?: string;
}

export function FolderBrowser({ onFolderSelect, selectedPath }: FolderBrowserProps) {
  const [currentPath, setCurrentPath] = useState("");
  const [listing, setListing] = useState<DirListing | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<string[]>([]);

  const client = createBridgeClient();

  const loadDir = useCallback(async (dirPath: string) => {
    setLoading(true);
    setError("");
    try {
      const result = await client.listDirs(dirPath);
      setListing(result);
      setCurrentPath(result.currentPath);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Start at system root on mount
  useEffect(() => {
    const isWin = navigator.platform.toUpperCase().includes("WIN");
    const root = isWin ? "C:\\" : "/";
    loadDir(root);
  }, [loadDir]);

  function handleClickDir(dirName: string) {
    const sep = listing?.separator || "\\";
    const newPath = currentPath.endsWith(sep)
      ? currentPath + dirName
      : currentPath + sep + dirName;
    setHistory((prev) => [...prev, currentPath]);
    loadDir(newPath);
  }

  function handleGoUp() {
    if (listing?.parentPath) {
      setHistory((prev) => prev.slice(0, -1));
      loadDir(listing.parentPath);
    }
  }

  function handleGoBack() {
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setHistory((h) => h.slice(0, -1));
      loadDir(prev);
    }
  }

  function handleSelectThisFolder() {
    onFolderSelect(currentPath);
  }

  function handlePathInput(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      const input = (e.target as HTMLInputElement).value.trim();
      if (input) {
        setHistory((prev) => [...prev, currentPath]);
        loadDir(input);
      }
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        Select Folder to Organize
      </label>

      {/* Path input bar */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleGoBack}
          disabled={history.length === 0}
          className="p-2 rounded-lg border border-gray-300 dark:border-zinc-700 disabled:opacity-30 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
          title="Go back"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          onClick={handleGoUp}
          disabled={!listing?.parentPath}
          className="p-2 rounded-lg border border-gray-300 dark:border-zinc-700 disabled:opacity-30 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
          title="Go up"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </button>
        <input
          type="text"
          defaultValue={currentPath}
          key={currentPath}
          onKeyDown={handlePathInput}
          placeholder="Type a path and press Enter"
          className="flex-1 px-3 py-2 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900 text-gray-900 dark:text-gray-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Folder list */}
      <div className="border border-gray-200 dark:border-zinc-700 rounded-lg overflow-hidden bg-white dark:bg-zinc-900">
        {loading ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            <div className="inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2" />
            <div className="text-sm">Loading...</div>
          </div>
        ) : error ? (
          <div className="p-4 text-red-500 text-sm">{error}</div>
        ) : (
          <div className="max-h-80 overflow-y-auto">
            {/* Go up row */}
            {listing?.parentPath && (
              <button
                onClick={handleGoUp}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors border-b border-gray-100 dark:border-zinc-800 text-left"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
                <span className="text-sm text-gray-600 dark:text-gray-400">..</span>
              </button>
            )}

            {/* Directory rows */}
            {listing?.directories.map((dir) => (
              <button
                key={dir}
                onClick={() => handleClickDir(dir)}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors text-left group"
              >
                <svg className="w-5 h-5 text-yellow-500 group-hover:text-yellow-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                </svg>
                <span className="text-sm text-gray-800 dark:text-gray-200">{dir}</span>
              </button>
            ))}

            {listing && listing.directories.length === 0 && (
              <div className="p-6 text-center text-gray-400 dark:text-gray-500 text-sm">
                No subfolders here
              </div>
            )}
          </div>
        )}
      </div>

      {/* Current path + Select button */}
      {currentPath && (
        <div className="flex items-center justify-between gap-3 p-3 bg-gray-50 dark:bg-zinc-800/50 rounded-lg">
          <div className="flex-1 min-w-0">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Selected</div>
            <div className="text-sm font-mono text-gray-800 dark:text-gray-200 truncate">{currentPath}</div>
          </div>
          <button
            onClick={handleSelectThisFolder}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
          >
            Select This Folder
          </button>
        </div>
      )}
    </div>
  );
}
