#!/usr/bin/env node

/**
 * REST API Server with Swagger UI
 * HTTP wrapper around MCP server for testing and documentation
 */

import express from "express";
import swaggerUi from "swagger-ui-express";
import cors from "cors";
import { LearningPathController } from "./src/controllers/learningPathController.js";
import { YouTubeController } from "./src/controllers/youtubeController.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize controllers
const learningPathController = new LearningPathController();
const youtubeController = new YouTubeController();

// Swagger/OpenAPI specification
const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "YouTube Learning Path MCP API",
    version: "1.0.0",
    description: "REST API for YouTube Learning Path Generator with MVC Architecture. Generate structured learning curricula from YouTube content.",
    contact: {
      name: "Shalin",
      email: "shalin@example.com"
    },
    license: {
      name: "ISC",
      url: "https://opensource.org/licenses/ISC"
    }
  },
  servers: [
    {
      url: `http://localhost:${PORT}`,
      description: "Development server"
    }
  ],
  tags: [
    {
      name: "Learning Paths",
      description: "Generate and manage learning paths"
    },
    {
      name: "YouTube",
      description: "YouTube video and channel operations"
    },
    {
      name: "System",
      description: "System information and health"
    }
  ],
  paths: {
    "/": {
      get: {
        tags: ["System"],
        summary: "API Information",
        description: "Get basic information about the API",
        responses: {
          200: {
            description: "Successful response",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    version: { type: "string" },
                    description: { type: "string" },
                    endpoints: { type: "object" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/learning-path": {
      post: {
        tags: ["Learning Paths"],
        summary: "Generate Learning Path",
        description: "Generate a structured week-by-week learning path with curated YouTube videos for a specific skill and level",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["goal"],
                properties: {
                  goal: {
                    type: "string",
                    description: "The learning goal (e.g., 'Flutter Developer', 'MERN Stack', 'Data Structures and Algorithms')",
                    example: "Flutter Developer"
                  },
                  level: {
                    type: "string",
                    enum: ["beginner", "intermediate", "advanced"],
                    default: "beginner",
                    description: "Skill level for the learning path",
                    example: "beginner"
                  }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Learning path generated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    goal: { type: "string" },
                    level: { type: "string" },
                    duration: { type: "string" },
                    totalWeeks: { type: "number" },
                    totalVideos: { type: "number" },
                    path: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          week: { type: "number" },
                          title: { type: "string" },
                          topics: { type: "array", items: { type: "string" } },
                          videoCount: { type: "number" },
                          videos: { type: "array" }
                        }
                      }
                    },
                    createdAt: { type: "string" }
                  }
                }
              }
            }
          },
          400: {
            description: "Validation error",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error"
                }
              }
            }
          },
          404: {
            description: "Learning path not found",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error"
                }
              }
            }
          }
        }
      }
    },
    "/api/learning-path/available": {
      get: {
        tags: ["Learning Paths"],
        summary: "Get Available Paths",
        description: "Get a list of all available learning paths and supported skill levels",
        responses: {
          200: {
            description: "Successful response",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    paths: {
                      type: "array",
                      items: { type: "string" },
                      example: ["flutter developer", "mern stack", "data structures and algorithms"]
                    },
                    levels: {
                      type: "array",
                      items: { type: "string" },
                      example: ["beginner", "intermediate", "advanced"]
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/learning-path/info/{goal}": {
      get: {
        tags: ["Learning Paths"],
        summary: "Get Path Info",
        description: "Get information about a specific learning path including available levels",
        parameters: [
          {
            name: "goal",
            in: "path",
            required: true,
            description: "Learning path goal",
            schema: {
              type: "string",
              example: "Flutter Developer"
            }
          }
        ],
        responses: {
          200: {
            description: "Path information retrieved",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    goal: { type: "string" },
                    availableLevels: {
                      type: "array",
                      items: { type: "string" }
                    }
                  }
                }
              }
            }
          },
          404: {
            description: "Path not found",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error"
                }
              }
            }
          }
        }
      }
    },
    "/api/youtube/search": {
      post: {
        tags: ["YouTube"],
        summary: "Search YouTube Videos",
        description: "Search YouTube for videos on a specific topic with detailed statistics",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["query"],
                properties: {
                  query: {
                    type: "string",
                    description: "Search query for YouTube videos",
                    example: "Flutter tutorial for beginners"
                  },
                  maxResults: {
                    type: "number",
                    minimum: 1,
                    maximum: 50,
                    default: 10,
                    description: "Maximum number of results to return",
                    example: 10
                  }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Search results retrieved",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    query: { type: "string" },
                    totalResults: { type: "number" },
                    videos: {
                      type: "array",
                      items: {
                        $ref: "#/components/schemas/Video"
                      }
                    }
                  }
                }
              }
            }
          },
          400: {
            description: "Validation error",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error"
                }
              }
            }
          }
        }
      }
    },
    "/api/youtube/video/{videoId}": {
      get: {
        tags: ["YouTube"],
        summary: "Get Video Details",
        description: "Get detailed information about a specific YouTube video",
        parameters: [
          {
            name: "videoId",
            in: "path",
            required: true,
            description: "YouTube video ID",
            schema: {
              type: "string",
              example: "dQw4w9WgXcQ"
            }
          }
        ],
        responses: {
          200: {
            description: "Video details retrieved",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Video"
                }
              }
            }
          },
          404: {
            description: "Video not found",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error"
                }
              }
            }
          }
        }
      }
    },
    "/api/youtube/channel/{channelId}": {
      get: {
        tags: ["YouTube"],
        summary: "Get Channel Info",
        description: "Get information about a YouTube channel including subscriber count and statistics",
        parameters: [
          {
            name: "channelId",
            in: "path",
            required: true,
            description: "YouTube channel ID",
            schema: {
              type: "string",
              example: "UCwXdFgeE9KYzlDdR7TG9cMw"
            }
          }
        ],
        responses: {
          200: {
            description: "Channel information retrieved",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    channelId: { type: "string" },
                    title: { type: "string" },
                    description: { type: "string" },
                    thumbnail: { type: "string" },
                    subscribers: { type: "number" },
                    videoCount: { type: "number" },
                    viewCount: { type: "number" }
                  }
                }
              }
            }
          },
          404: {
            description: "Channel not found",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Error"
                }
              }
            }
          }
        }
      }
    },
    "/health": {
      get: {
        tags: ["System"],
        summary: "Health Check",
        description: "Check if the API is running and healthy",
        responses: {
          200: {
            description: "API is healthy",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "healthy" },
                    timestamp: { type: "string" },
                    uptime: { type: "number" }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  components: {
    schemas: {
      Video: {
        type: "object",
        properties: {
          videoId: { type: "string", example: "dQw4w9WgXcQ" },
          title: { type: "string", example: "Introduction to Flutter" },
          channel: { type: "string", example: "Flutter Official" },
          channelId: { type: "string" },
          url: { type: "string", example: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
          views: { type: "number", example: 1500000 },
          likes: { type: "number", example: 45000 },
          comments: { type: "number", example: 1200 },
          publishedAt: { type: "string", format: "date-time" },
          thumbnail: { type: "string", format: "uri" },
          thumbnailHigh: { type: "string", format: "uri" },
          description: { type: "string" },
          duration: { type: "string", example: "PT15M30S" }
        }
      },
      Error: {
        type: "object",
        properties: {
          error: { type: "boolean", example: true },
          type: { type: "string", example: "ValidationError" },
          message: { type: "string", example: "Invalid input provided" },
          field: { type: "string", nullable: true },
          timestamp: { type: "string", format: "date-time" }
        }
      }
    }
  }
};

// Swagger UI setup
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
  customSiteTitle: "YouTube Learning Path API",
  customCss: '.swagger-ui .topbar { display: none }',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: 'list',
    filter: true,
    showExtensions: true,
    showCommonExtensions: true
  }
}));

// API Routes

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: "YouTube Learning Path MCP API",
    version: "1.0.0",
    description: "REST API for testing MCP server functionality",
    documentation: `http://localhost:${PORT}/api-docs`,
    endpoints: {
      swagger: "/api-docs",
      health: "/health",
      learningPath: "/api/learning-path",
      availablePaths: "/api/learning-path/available",
      pathInfo: "/api/learning-path/info/:goal",
      searchYouTube: "/api/youtube/search",
      videoDetails: "/api/youtube/video/:videoId",
      channelInfo: "/api/youtube/channel/:channelId"
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Learning Path Routes
app.post('/api/learning-path', async (req, res) => {
  try {
    const result = await learningPathController.generatePath(req.body);
    
    if (result.error) {
      return res.status(result.type === 'ValidationError' ? 400 : 404).json(result);
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

app.get('/api/learning-path/available', (req, res) => {
  try {
    const result = learningPathController.getAvailablePaths();
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

app.get('/api/learning-path/info/:goal', (req, res) => {
  try {
    const result = learningPathController.getPathInfo(req.params.goal);
    
    if (result.error) {
      return res.status(404).json(result);
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// YouTube Routes
app.post('/api/youtube/search', async (req, res) => {
  try {
    const result = await youtubeController.searchVideos(req.body);
    
    if (result.error) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

app.get('/api/youtube/video/:videoId', async (req, res) => {
  try {
    const result = await youtubeController.getVideoById(req.params.videoId);
    
    if (result.error) {
      return res.status(result.type === 'NotFoundError' ? 404 : 400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

app.get('/api/youtube/channel/:channelId', async (req, res) => {
  try {
    const result = await youtubeController.getChannelInfo(req.params.channelId);
    
    if (result.error) {
      return res.status(result.type === 'NotFoundError' ? 404 : 400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: true,
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: true,
    message: `Cannot ${req.method} ${req.path}`,
    availableEndpoints: `http://localhost:${PORT}/`,
    documentation: `http://localhost:${PORT}/api-docs`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: true,
    message: err.message || 'Internal server error',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 YouTube Learning Path API Server started!`);
  console.log(`\n📚 Swagger UI: http://localhost:${PORT}/api-docs`);
  console.log(`🏠 API Root: http://localhost:${PORT}/`);
  console.log(`💚 Health Check: http://localhost:${PORT}/health`);
  console.log(`\n✨ Available endpoints:`);
  console.log(`   POST /api/learning-path - Generate learning path`);
  console.log(`   GET  /api/learning-path/available - List available paths`);
  console.log(`   GET  /api/learning-path/info/:goal - Get path info`);
  console.log(`   POST /api/youtube/search - Search YouTube`);
  console.log(`   GET  /api/youtube/video/:videoId - Get video details`);
  console.log(`   GET  /api/youtube/channel/:channelId - Get channel info`);
  console.log(`\nPress Ctrl+C to stop the server\n`);
});
