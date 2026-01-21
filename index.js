#!/usr/bin/env node

/**
 * Entry Point
 * Bootstraps and starts the MCP server
 */

import { MCPServer } from "./src/server.js";

async function main() {
  try {
    const server = new MCPServer();
    await server.start();
  } catch (error) {
    console.error("Fatal error starting server:", error);
    process.exit(1);
  }
}

main();
