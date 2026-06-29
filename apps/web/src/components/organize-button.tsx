"use client";
import { useState } from "react";

interface OrganizeButtonProps {
  folderPath: string;
  onOrganize: (jobId: string) => void;
}

export function OrganizeButton({ folderPath, onOrganize }: OrganizeButtonProps) {
  const [busy, setBusy] = useState(false);

  async function handleOrganize() {
    if (!folderPath) return;
    setBusy(true);
    try {
      const res = await fetch("http://localhost:43125/organize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderPath }),
      });
      const data = (await res.json()) as { jobId: string };
      onOrganize(data.jobId);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={handleOrganize}
      disabled={!folderPath || busy}
      className="px-8 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition-colors"
    >
      {busy ? "Organizing..." : "Organize"}
    </button>
  );
}
