const BRIDGE_URL = "http://localhost:43125";

export interface QuickAccess {
  name: string;
  path: string;
}

export interface DirListing {
  currentPath: string;
  parentPath: string | null;
  isRoot: boolean;
  separator: string;
  drives: string[];
  quickAccess: QuickAccess[];
  directories: string[];
}

export interface BridgeClient {
  listDirs(dirPath: string): Promise<DirListing>;
  scan(folderPath: string): Promise<unknown>;
  organize(folderPath: string): Promise<unknown>;
  health(): Promise<boolean>;
  events(): WebSocket;
}

export function createBridgeClient(): BridgeClient {
  return {
    async listDirs(dirPath: string) {
      const res = await fetch(`${BRIDGE_URL}/list-dirs?path=${encodeURIComponent(dirPath)}`);
      if (!res.ok) throw new Error(`List dirs failed: ${res.status}`);
      return res.json() as Promise<DirListing>;
    },

    async scan(folderPath: string) {
      const res = await fetch(`${BRIDGE_URL}/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderPath }),
      });
      if (!res.ok) throw new Error(`Scan failed: ${res.status}`);
      return res.json();
    },

    async organize(folderPath: string) {
      const res = await fetch(`${BRIDGE_URL}/organize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderPath }),
      });
      if (!res.ok) throw new Error(`Organize failed: ${res.status}`);
      return res.json();
    },

    async health() {
      try {
        const res = await fetch(`${BRIDGE_URL}/health`);
        const data = (await res.json()) as { status?: string };
        return data.status === "ok";
      } catch {
        return false;
      }
    },

    events() {
      return new WebSocket(`ws://localhost:43125/events`);
    },
  };
}
