"use client";
import { useState, useEffect } from "react";
import { useOrganizerStore } from "@/store/organizer-store";
import { useBridgeConnection } from "@/hooks/use-bridge-connection";
import { FolderPickerModal } from "./folder-picker-modal";
import { useMemo } from "react";
import { ScanSummary } from "./scan-summary";
import { OrganizeButton } from "./organize-button";
import { EventTreeView } from "./event-tree";
import { ActivityFeed } from "./activity-feed";
import { SummaryPanel } from "./summary-panel";
import { createBridgeClient } from "@/lib/bridge-client";

export function OrganizerScreen() {
  useBridgeConnection();

  const {
    folderPath,
    setFolderPath,
    setScanResult,
    setJobStatus,
    setJobId,
    events,
    addEvent,
    clearEvents,
    updateFileStatus,
    setError,
    setDuration,
  } = useOrganizerStore();

  const connected = useOrganizerStore((s) => s.connected);
  const error = useOrganizerStore((s) => s.error);
  const scanResult = useOrganizerStore((s) => s.scanResult);

  useEffect(() => {
    if (!folderPath) {
      clearEvents();
      setScanResult(null);
      setJobStatus("idle");
      return;
    }

    async function fetchScan() {
      try {
        const client = createBridgeClient();
        const result = await client.scan(folderPath);
        setScanResult(result as ScanResult);
      } catch (err) {
        setError((err as Error).message);
      }
    }

    fetchScan();
  }, [folderPath, setScanResult, setError, clearEvents, setJobStatus]);

  useEffect(() => {
    if (!folderPath) return;

    const client = createBridgeClient();
    const socket = client.events();

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as OrganizerEvent;
        addEvent(data);

        if (data.type === "file-move-started") {
          updateFileStatus(data.payload.fileId as string, "moving");
        } else if (data.type === "file-move-completed") {
          updateFileStatus(data.payload.fileId as string, "done");
        } else if (data.type === "file-skipped") {
          updateFileStatus(data.payload.fileId as string, "skipped");
        }
      } catch (err) {
        setError((err as Error).message);
      }
    };

    socket.onerror = () => {
      setError("WebSocket connection error");
    };

    socket.onclose = () => {
      setError("WebSocket disconnected");
    };

    return () => {
      socket.close();
    };
  }, [folderPath, addEvent, updateFileStatus, setError]);

  const handleFolderSelect = (path: string) => {
    setFolderPath(path);
    setError(null);
  };

  const handleOrganize = async (jobId: string) => {
    setJobId(jobId);
    setJobStatus("organizing");
    setDuration(Date.now());

    try {
      const client = createBridgeClient();
      await client.organize(folderPath);
    } catch (err) {
      setError((err as Error).message);
      setJobStatus("failed");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-gray-200 dark:border-zinc-800 p-6">
        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">
          SortForge
        </h2>
        <FolderPickerModal onFolderSelect={handleFolderSelect} />
      </div>

      <ScanSummary scanResult={scanResult} />

      <OrganizeButton folderPath={folderPath} onOrganize={handleOrganize} />

      <EventTreeView events={events} />

      <ActivityFeed events={events} />

      <SummaryPanel events={events} completedJob={null} />

      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="text-red-800 dark:text-red-200 font-medium">
            Error
          </div>
          <div className="text-red-700 dark:text-red-300 text-sm mt-1">
            {error}
          </div>
        </div>
      )}
    </div>
  );
}
