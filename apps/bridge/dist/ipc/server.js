"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.createServer = createServer;
const http = __importStar(require("http"));
const ws_1 = require("ws");
const walk_1 = require("../scanner/walk");
const planner_1 = require("../organizer/planner");
const executor_1 = require("../organizer/executor");
const defaults_1 = require("../config/defaults");
function sendJSON(res, status, data) {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
}
function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk;
        });
        req.on("end", () => {
            try {
                resolve(JSON.parse(body));
            }
            catch {
                resolve({});
            }
        });
        req.on("error", reject);
    });
}
function createServer(port = defaults_1.CONFIG.PORT, onEvent) {
    return new Promise((resolve) => {
        const wss = new ws_1.WebSocketServer({ noServer: true });
        const clients = new Set();
        const broadcast = (event) => {
            const message = JSON.stringify(event);
            for (const client of clients) {
                if (client.readyState === ws_1.WebSocket.OPEN) {
                    client.send(message);
                }
            }
            if (onEvent)
                onEvent(event);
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
                    const folderPath = body.folderPath;
                    if (!folderPath) {
                        sendJSON(res, 400, { error: "folderPath is required" });
                        return;
                    }
                    const result = (0, walk_1.scanFolder)(folderPath);
                    sendJSON(res, 200, result);
                }
                catch (err) {
                    const msg = err instanceof Error ? err.message : String(err);
                    sendJSON(res, 500, { error: msg });
                }
                return;
            }
            // POST /organize - Start organization
            if (req.method === "POST" && url.pathname === "/organize") {
                try {
                    const body = await parseBody(req);
                    const folderPath = body.folderPath;
                    if (!folderPath) {
                        sendJSON(res, 400, { error: "folderPath is required" });
                        return;
                    }
                    // Scan first, then organize
                    const scan = (0, walk_1.scanFolder)(folderPath);
                    const plan = (0, planner_1.buildPlan)(scan);
                    // Execute plan asynchronously
                    (0, executor_1.executePlan)(plan, (event) => {
                        broadcast(event);
                        if (event.type === "job-completed") {
                            // executor already broadcasts job-completed, no need to broadcast again
                            return;
                        }
                    })
                        .catch((err) => {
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
                }
                catch (err) {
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
                wss.handleUpgrade(request, socket, head, (ws) => {
                    clients.add(ws);
                    ws.on("close", () => {
                        clients.delete(ws);
                    });
                });
            }
            else {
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
//# sourceMappingURL=server.js.map