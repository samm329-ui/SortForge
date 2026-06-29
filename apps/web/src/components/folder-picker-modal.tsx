"use client";
import { useState, useCallback } from "react";
import { createBridgeClient, type DirListing, type QuickAccess } from "@/lib/bridge-client";

interface FolderPickerModalProps {
  onFolderSelect: (path: string) => void;
}

export function FolderPickerModal({ onFolderSelect }: FolderPickerModalProps) {
  const [open, setOpen] = useState(false);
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

  function openPicker() {
    setOpen(true);
    setHistory([]);
    loadDir("__root__");
  }

  function handleClickDir(dirName: string) {
    if (!listing) return;
    const sep = listing.separator;
    const newPath = currentPath.endsWith(sep)
      ? currentPath + dirName
      : currentPath + sep + dirName;
    setHistory((prev) => [...prev, currentPath]);
    loadDir(newPath);
  }

  function handleDriveClick(drive: string) {
    setHistory((prev) => [...prev, currentPath]);
    loadDir(drive + "\\");
  }

  function handleQuickAccess(qa: QuickAccess) {
    setHistory((prev) => [...prev, currentPath]);
    loadDir(qa.path);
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

  function handleSelect() {
    if (currentPath && currentPath !== "__root__") {
      onFolderSelect(currentPath);
      setOpen(false);
    }
  }

  function handlePathInput(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      const val = (e.target as HTMLInputElement).value.trim();
      if (val) {
        setHistory((prev) => [...prev, currentPath]);
        loadDir(val);
      }
    }
  }

  function handleClose() {
    setOpen(false);
    setHistory([]);
  }

  const isAtRoot = currentPath === "__root__";

  return (
    <>
      {/* Trigger */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <input
          type="text"
          value={currentPath === "__root__" ? "" : currentPath}
          readOnly
          placeholder="No folder selected — click Browse"
          className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900 text-gray-900 dark:text-gray-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={openPicker}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          Browse
        </button>
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleClose} />

          <div className="relative bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-2xl mx-4 flex flex-col max-h-[85vh] overflow-hidden">

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-zinc-700 shrink-0">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Select Folder</h3>
              <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors">
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Nav bar */}
            <div className="flex items-center gap-1.5 px-5 py-2.5 border-b border-gray-100 dark:border-zinc-800 shrink-0">
              <button onClick={handleGoBack} disabled={history.length === 0}
                className="p-1.5 rounded-md border border-gray-200 dark:border-zinc-700 disabled:opacity-25 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors" title="Back">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button onClick={handleGoUp} disabled={isAtRoot || !listing?.parentPath}
                className="p-1.5 rounded-md border border-gray-200 dark:border-zinc-700 disabled:opacity-25 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors" title="Up">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
              </button>
              <button onClick={() => { setHistory((prev) => [...prev, currentPath]); loadDir("__root__"); }}
                className="p-1.5 rounded-md border border-gray-200 dark:border-zinc-700 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors" title="This PC">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </button>
              <input
                type="text"
                defaultValue={isAtRoot ? "" : currentPath}
                key={currentPath}
                onKeyDown={handlePathInput}
                placeholder="Type a path and press Enter"
                className="flex-1 px-3 py-1.5 border border-gray-200 dark:border-zinc-700 rounded-md bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-gray-100 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Content area: sidebar + list */}
            <div className="flex flex-1 min-h-0 overflow-hidden">

              {/* Sidebar: Quick Access + Drives */}
              {!isAtRoot && listing && (listing.drives.length > 0 || listing.quickAccess.length > 0) && (
                <div className="w-52 border-r border-gray-200 dark:border-zinc-700 overflow-y-auto bg-gray-50 dark:bg-zinc-800/50 shrink-0 hidden sm:block">
                  {/* Quick Access */}
                  {listing.quickAccess.length > 0 && (
                    <div className="p-3">
                      <div className="text-[10px] font-semibold uppercase text-gray-400 dark:text-gray-500 tracking-wider mb-1.5">Quick Access</div>
                      {listing.quickAccess.map((qa) => (
                        <button key={qa.path} onClick={() => handleQuickAccess(qa)}
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors group">
                          <QuickAccessIcon name={qa.name} />
                          <span className="text-xs text-gray-700 dark:text-gray-300 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">{qa.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {/* Drives */}
                  {listing.drives.length > 0 && listing.drives[0] !== "/" && (
                    <div className="p-3 border-t border-gray-200 dark:border-zinc-700">
                      <div className="text-[10px] font-semibold uppercase text-gray-400 dark:text-gray-500 tracking-wider mb-1.5">Drives</div>
                      {listing.drives.map((drive) => (
                        <button key={drive} onClick={() => handleDriveClick(drive)}
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors group">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                          </svg>
                          <span className="text-xs text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">{drive}\</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Main file list */}
              <div className="flex-1 overflow-y-auto min-h-0">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-500 dark:text-gray-400">
                    <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2" />
                    <span className="text-sm">Loading...</span>
                  </div>
                ) : error ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-lg">{error}</div>
                  </div>
                ) : isAtRoot ? (
                  /* Root view: Drives + Quick Access */
                  <div className="p-4 space-y-5">
                    {/* Quick Access */}
                    {listing && listing.quickAccess.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          <span className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500 tracking-wider">Quick Access</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                          {listing.quickAccess.map((qa) => (
                            <button key={qa.path} onClick={() => handleQuickAccess(qa)}
                              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-transparent hover:border-blue-200 dark:hover:border-blue-800 transition-all group">
                              <QuickAccessIcon name={qa.name} />
                              <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">{qa.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Drives */}
                    {listing && listing.drives.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5h.01" />
                          </svg>
                          <span className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500 tracking-wider">{listing.drives[0] === "/" ? "File System" : "Drives"}</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                          {listing.drives.map((drive) => (
                            <button key={drive} onClick={() => handleDriveClick(drive)}
                              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-transparent hover:border-blue-200 dark:hover:border-blue-800 transition-all group">
                              <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                              </svg>
                              <div>
                                <div className="text-sm font-medium text-gray-800 dark:text-gray-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">{drive}\</div>
                                <div className="text-[10px] text-gray-400">Local Disk</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Normal directory listing */
                  <div className="p-2 space-y-0.5">
                    {listing?.directories.map((dir) => (
                      <button key={dir} onClick={() => handleClickDir(dir)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors text-left group">
                        <svg className="w-5 h-5 text-yellow-500 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                        </svg>
                        <span className="text-sm text-gray-800 dark:text-gray-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">{dir}</span>
                      </button>
                    ))}
                    {listing && listing.directories.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-500">
                        <svg className="w-12 h-12 mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                        </svg>
                        <span className="text-sm">No subfolders</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-5 py-4 border-t border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800/50 shrink-0">
              <div className="flex-1 min-w-0 mr-4">
                <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wide">Selected folder</div>
                <div className="text-sm font-mono text-gray-800 dark:text-gray-200 truncate">
                  {isAtRoot ? "Choose a drive or folder" : currentPath}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={handleClose}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded-lg transition-colors">
                  Cancel
                </button>
                <button onClick={handleSelect} disabled={isAtRoot}
                  className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 rounded-lg transition-colors">
                  Select Folder
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function QuickAccessIcon({ name }: { name: string }) {
  const iconClass = "w-4 h-4 shrink-0";
  switch (name) {
    case "Desktop":
      return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
    case "Downloads":
      return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;
    case "Documents":
      return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
    case "Pictures":
      return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
    case "Music":
      return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>;
    case "Videos":
      return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;
    default:
      return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>;
  }
}
