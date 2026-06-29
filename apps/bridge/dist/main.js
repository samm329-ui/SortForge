"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ipc_1 = require("./ipc");
const defaults_1 = require("./config/defaults");
async function main() {
    console.log(`Starting SortForge Bridge on port ${defaults_1.CONFIG.PORT}...`);
    const bridge = await (0, ipc_1.createServer)(defaults_1.CONFIG.PORT, (event) => {
        console.log(`[Event] ${event.type}`, event.payload);
    });
    console.log(`Bridge server running at http://localhost:${bridge.port}`);
    console.log(`WebSocket endpoint at ws://localhost:${bridge.port}/events`);
}
main().catch((err) => {
    console.error("Failed to start bridge:", err);
    process.exit(1);
});
//# sourceMappingURL=main.js.map