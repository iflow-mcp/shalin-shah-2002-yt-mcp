/**
 * MCP Server
 * Main server implementation with MVC architecture
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {CallToolRequestSchema,ListToolsRequestSchema,} from "@modelcontextprotocol/sdk/types.js";
import { LearningPathController } from "./controllers/learningPathController.js";
import { YouTubeController } from "./controllers/youtubeController.js";
import { config } from "./config/config.js";

export class MCPServer {
  constructor() {
    this.learningPathController = new LearningPathController();
    this.youtubeController = new YouTubeController();

    this.server = new Server(
      {
        name: config.server.name,
        version: config.server.version,
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this._registerHandlers();
  }

  _registerHandlers() {
    // Register list tools handler
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "generate_learning_path",
            description:
              "Generate a structured learning path from YouTube videos for a specific skill/topic. Returns a week-by-week curriculum with curated video content.",
            inputSchema: {
              type: "object",
              properties: {
                goal: {
                  type: "string",
                  description:
                    "The learning goal (e.g., 'Flutter Developer', 'MERN Stack', 'Data Structures and Algorithms')",
                },
                level: {
                  type: "string",
                  description: "Skill level: 'beginner', 'intermediate', or 'advanced'",
                  enum: ["beginner", "intermediate", "advanced"],
                  default: "beginner",
                },
              },
              required: ["goal"],
            },
          },
          {
            name: "search_youtube",
            description:
              "Search YouTube for videos on a specific topic and return detailed results with statistics.",
            inputSchema: {
              type: "object",
              properties: {
                query: {
                  type: "string",
                  description: "Search query for YouTube videos",
                },
                maxResults: {
                  type: "number",
                  description: "Maximum number of results to return (1-50)",
                  default: 10,
                },
              },
              required: ["query"],
            },
          },
          {
            name: "get_video_details",
            description:
              "Get detailed information about a specific YouTube video by its video ID.",
            inputSchema: {
              type: "object",
              properties: {
                videoId: {
                  type: "string",
                  description: "YouTube video ID",
                },
              },
              required: ["videoId"],
            },
          },
          {
            name: "get_available_paths",
            description:
              "Get a list of all available learning paths and supported skill levels.",
            inputSchema: {
              type: "object",
              properties: {},
            },
          },
          {
            name: "get_channel_info",
            description:
              "Get information about a YouTube channel including subscriber count and video statistics.",
            inputSchema: {
              type: "object",
              properties: {
                channelId: {
                  type: "string",
                  description: "YouTube channel ID",
                },
              },
              required: ["channelId"],
            },
          },
        ],
      };
    });

    // Register call tool handler
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      return await this._handleToolCall(request);
    });
  }

  async _handleToolCall(request) {
    const { name, arguments: args } = request.params;

    try {
      let result;

      switch (name) {
        case "generate_learning_path":
          result = await this.learningPathController.generatePath(args);
          break;

        case "search_youtube":
          result = await this.youtubeController.searchVideos(args);
          break;

        case "get_video_details":
          result = await this.youtubeController.getVideoById(args.videoId);
          break;

        case "get_available_paths":
          result = this.learningPathController.getAvailablePaths();
          break;

        case "get_channel_info":
          result = await this.youtubeController.getChannelInfo(args.channelId);
          break;

        default:
          result = {
            error: true,
            message: `Unknown tool: ${name}`,
          };
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                error: true,
                message: error.message,
                stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error(`${config.server.name} v${config.server.version} running on stdio`);
  }
}
