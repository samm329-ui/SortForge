import { createServer } from "./ipc/server";
import { CONFIG } from "./config/defaults";

async function main() {
  try {
    const server = await createServer(CONFIG.PORT);
    console.log(`SortForge Bridge server running on port ${server.port}`);

    process.on("SIGINT", async () => {
      console.log("\nShutting down server...");
      await server.stop();
      process.exit(0);
    });

    process.on("SIGTERM", async () => {
      await server.stop();
      process.exit(0);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

main();
