import * as http from "http";
import { WebSocketServer } from "ws";
import { OrganizerEvent } from "../organizer/executor";
export interface BridgeServer {
    server: http.Server;
    wss: WebSocketServer;
    port: number;
    stop: () => Promise<void>;
}
export declare function createServer(port?: number, onEvent?: (event: OrganizerEvent) => void): Promise<BridgeServer>;
//# sourceMappingURL=server.d.ts.map