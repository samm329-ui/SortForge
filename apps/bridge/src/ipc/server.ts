import * as http from "http";
import * as net from "net";
import { WebSocketServer, WebSocket } from "ws";
import { scanFolder, ScanResult } from "../scanner/walk";
import { buildPlan, OrganizationPlan } from "../organizer/planner";
import { executePlan, OrganizerEvent, ExecuteResult } from "../organizer/executor";
import { CONFIG } from "../config/defaults";

export interface BridgeServer {
  server: http.Server;
  wss: WebSocketServer;
  port: number;
  stop: () => Promise<void>;
}

function sendJSON(res: http.ServerResponse, status: number, data: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function parseBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk: string) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        resolve({});
      }
    });
    req.on("error", reject);
  });
}

export function createServer(
  port: number = CONFIG.PORT,
  onEvent?: (event: OrganizerEvent) => void
): Promise<BridgeServer> {
  return new Promise((resolve) => {
    const wss = new WebSocketServer({ noServer: true });
    const clients = new Set<WebSocket>();

    const broadcast = (event: OrganizerEvent) => {
      const message = JSON.stringify(event);
      for (const client of clients) {
        if (client.readyState === WebSocket.OPEN) {
          client.send(message);
        }
      }
      if (onEvent) onEvent(event);
    };

    const server = http.createServer(async (req, res) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");

      if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
      }

      const url = new URL(req.url || "/", `http://${req.headers.host}`);

      // POST /scan - Scan a folder
      if (req.method === "POST" && url.pathname === "/scan") {
        try {
          const body = await parseBody(req);
          const folderPath = body.folderPath as string;

          if (!folderPath) {
            sendJSON(res, 400, { error: "folderPath is required" });
            return;
          }

          const result = scanFolder(folderPath);
          sendJSON(res, 200, result);
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          sendJSON(res, 500, { error: msg });
        }
        return;
      }

      // POST /organize - Start organization
      if (req.method === "POST" && url.pathname === "/organize") {
        try {
          const body = await parseBody(req);
          const folderPath = body.folderPath as string;

          if (!folderPath) {
            sendJSON(res, 400, { error: "folderPath is required" });
            return;
          }

          // Scan first, then organize
          const scan = scanFolder(folderPath);
          const plan = buildPlan(scan);

            // Execute plan asynchronously
            executePlan(plan, (event) => {
              broadcast(event);
              if (event.type === "job-completed") {
                // executor already broadcasts job-completed, no need to broadcast again
                return;
              }
            })
              .catch((err: unknown) => {
                const msg = err instanceof Error ? err.message : String(err);
                broadcast({
                  type: "job-failed",
                  jobId: "unknown",
                  timestamp: Date.now(),
                  payload: { error: msg },
                });
              });

          sendJSON(res, 202, {
            message: "Organization started",
            folderPath,
            totalFiles: scan.totalFiles,
          });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          sendJSON(res, 500, { error: msg });
        }
        return;
      }

      // GET /list-dirs?path=... - List subdirectories (File Explorer style)
      if (req.method === "GET" && url.pathname === "/list-dirs") {
        try {
          const fs = await import("fs");
          const path = await import("path");
          const os = await import("os");

          const dirPath = url.searchParams.get("path");
          const separator = process.platform === "win32" ? "\\" : "/";

          // No path or special "drives" path → return drives + user folders
          if (!dirPath || dirPath === "__root__") {
            const result: Record<string, unknown> = {
              currentPath: "__root__",
              parentPath: null,
              isRoot: true,
              separator,
              drives: [] as string[],
              quickAccess: [] as { name: string; path: string }[],
              directories: [] as string[],
            };

            // Detect drives on Windows
            if (process.platform === "win32") {
              const { execSync } = await import("child_process");
              try {
                const output = execSync("wmic logicaldisk get name", { encoding: "utf-8", timeout: 5000 });
                const drives = output.split("\n").map((l: string) => l.trim()).filter((l: string) => /^[A-Z]:$/.test(l));
                result.drives = drives;
              } catch {
                result.drives = ["C:"];
              }
            } else {
              result.drives = ["/"];
            }

            // User quick-access folders
            const home = os.homedir();
            const quickAccess: { name: string; path: string }[] = [];

            const possibleFolders = [
              { name: "Desktop", folder: "Desktop" },
              { name: "Downloads", folder: "Downloads" },
              { name: "Documents", folder: "Documents" },
              { name: "Pictures", folder: "Pictures" },
              { name: "Music", folder: "Music" },
              { name: "Videos", folder: "Videos" },
            ];

            for (const pf of possibleFolders) {
              const fullPath = path.join(home, pf.folder);
              if (fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory()) {
                quickAccess.push({ name: pf.name, path: fullPath });
              }
            }

            // Add home itself
            quickAccess.push({ name: "User Home", path: home });

            result.quickAccess = quickAccess;
            result.directories = [];

            sendJSON(res, 200, result);
            return;
          }

          // Validate the path exists
          if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
            sendJSON(res, 400, { error: "Path is not a valid directory" });
            return;
          }

          const entries = fs.readdirSync(dirPath, { withFileTypes: true });
          const dirs: string[] = [];

          for (const entry of entries) {
            if (entry.isDirectory() && !entry.name.startsWith(".")) {
              dirs.push(entry.name);
            }
          }

          dirs.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));

          const parentPath = path.dirname(dirPath);
          const isRoot = dirPath === parentPath || (process.platform === "win32" && /^[A-Z]:\\?$/.test(dirPath));

          sendJSON(res, 200, {
            currentPath: dirPath,
            parentPath: isRoot ? null : parentPath,
            isRoot,
            separator,
            drives: [],
            quickAccess: [],
            directories: dirs,
          });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          sendJSON(res, 500, { error: msg });
        }
        return;
      }

      // GET /health - Health check
      if (req.method === "GET" && url.pathname === "/health") {
        sendJSON(res, 200, { status: "ok", timestamp: Date.now() });
        return;
      }

      sendJSON(res, 404, { error: "Not found" });
    });

    // Handle WebSocket upgrade
    server.on("upgrade", (request, socket, head) => {
      const url = new URL(request.url || "/", `http://${request.headers.host}`);

      if (url.pathname === "/events") {
        wss.handleUpgrade(request, socket as net.Socket, head, (ws) => {
          clients.add(ws);
          ws.on("close", () => {
            clients.delete(ws);
          });
        });
      } else {
        socket.destroy();
      }
    });

    server.listen(port, () => {
      const addr = server.address();
      const actualPort = typeof addr === "object" && addr ? addr.port : port;
      resolve({
        server,
        wss,
        port: actualPort,
        stop: () => {
          return new Promise((resolveStop) => {
            for (const client of clients) {
              client.close();
            }
            wss.close();
            server.close(() => resolveStop());
          });
        },
      });
    });
  });
}
