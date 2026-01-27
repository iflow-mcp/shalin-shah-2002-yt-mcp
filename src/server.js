/**
 * LearnFlow AI - MCP Server
 * Your AI-Powered Learning Companion | Learn. Build. Play.
 * 
 * Features:
 * - 27 powerful tools for learning
 * - Dynamic learning paths for ANY topic
 * - Quality-filtered video recommendations (80%+ positive)
 * - 18 built-in prompts for quick learning
 * - Progress tracking & personalization
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { LearningPathController } from "./controllers/learningPathController.js";
import { YouTubeController } from "./controllers/youTubeController.js";
import { SmartLearningController } from "./controllers/smartLearningController.js";
import { config, setApiKey, hasApiKey, getApiKey } from "./config/config.js";
import { PromptManager } from "./prompts/promptManager.js";
import axios from "axios";

export class MCPServer {
  constructor() {
    this.learningPathController = new LearningPathController();
    this.youtubeController = new YouTubeController();
    this.smartLearningController = new SmartLearningController();
    this.promptManager = new PromptManager();

    this.server = new Server(
      {
        name: config.server.name,
        version: config.server.version,
      },
      {
        capabilities: {
          tools: {},
          prompts: {},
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
          // ========================================
          // YOUTUBE TOOLS
          // ========================================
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
          {
            name: "get_video_comments",
            description:
              "Fetch comments from a YouTube video to judge its quality. Returns top comments with likes and sentiment hints. Useful for understanding viewer feedback before watching.",
            inputSchema: {
              type: "object",
              properties: {
                videoId: {
                  type: "string",
                  description: "YouTube video ID",
                },
                maxResults: {
                  type: "number",
                  description: "Maximum number of comments to fetch (1-100)",
                  default: 20,
                },
              },
              required: ["videoId"],
            },
          },
          {
            name: "get_video_timestamps",
            description:
              "Extract timestamps/chapters from a YouTube video description. Returns structured timestamps with time codes and labels for easy navigation.",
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
            name: "analyze_video",
            description:
              "Comprehensive video analysis: Get video details, comments, timestamps, sentiment analysis, and a quality recommendation score. Perfect for deciding if a video is worth watching.",
            inputSchema: {
              type: "object",
              properties: {
                videoId: {
                  type: "string",
                  description: "YouTube video ID",
                },
                maxComments: {
                  type: "number",
                  description: "Maximum comments to analyze (default 15)",
                  default: 15,
                },
              },
              required: ["videoId"],
            },
          },

          // ========================================
          // PLAYLIST TOOLS
          // ========================================
          {
            name: "get_playlist_videos",
            description:
              "Get all videos from a YouTube playlist with detailed statistics for each video. Perfect for course playlists and tutorial series.",
            inputSchema: {
              type: "object",
              properties: {
                playlistId: {
                  type: "string",
                  description: "YouTube playlist ID (e.g., PLxxxxxx)",
                },
                maxResults: {
                  type: "number",
                  description: "Maximum videos to fetch (1-50)",
                  default: 50,
                },
              },
              required: ["playlistId"],
            },
          },
          {
            name: "analyze_playlist",
            description:
              "Comprehensive playlist analysis: total duration, average quality, best/worst videos, consistency score, and recommendation. Great for evaluating course playlists.",
            inputSchema: {
              type: "object",
              properties: {
                playlistId: {
                  type: "string",
                  description: "YouTube playlist ID",
                },
              },
              required: ["playlistId"],
            },
          },

          // ========================================
          // COMPARISON & DISCOVERY TOOLS
          // ========================================
          {
            name: "compare_videos",
            description:
              "Compare 2-5 videos side by side. Returns winner, ranking, and comparison across views, engagement, timestamps, and sentiment. Perfect for choosing the best tutorial.",
            inputSchema: {
              type: "object",
              properties: {
                videoIds: {
                  type: "array",
                  items: { type: "string" },
                  description: "Array of 2-5 YouTube video IDs to compare",
                },
              },
              required: ["videoIds"],
            },
          },
          {
            name: "get_related_videos",
            description:
              "Find videos related to a given video. Useful for building a learning queue or finding alternative explanations of the same topic.",
            inputSchema: {
              type: "object",
              properties: {
                videoId: {
                  type: "string",
                  description: "YouTube video ID to find related content for",
                },
                maxResults: {
                  type: "number",
                  description: "Maximum related videos to return (default 10)",
                  default: 10,
                },
              },
              required: ["videoId"],
            },
          },

          // ========================================
          // TRANSCRIPT & CHANNEL TOOLS
          // ========================================
          {
            name: "get_video_transcript",
            description:
              "Get video transcript or summary info. Returns: video title, channel, duration, available caption languages, and when transcripts are restricted, provides suggested topics from metadata, description excerpt, and manual workaround instructions.",
            inputSchema: {
              type: "object",
              properties: {
                videoId: {
                  type: "string",
                  description: "YouTube video ID",
                },
                language: {
                  type: "string",
                  description: "Preferred language code (default: 'en')",
                  default: "en",
                },
              },
              required: ["videoId"],
            },
          },
          {
            name: "get_full_transcript",
            description:
              "Fetch the FULL transcript/captions text from a YouTube video. Returns the complete spoken content with timestamps, sections, and key topics covered. If transcript is restricted by YouTube, provides video summary with topics from metadata and description instead.",
            inputSchema: {
              type: "object",
              properties: {
                videoId: {
                  type: "string",
                  description: "YouTube video ID",
                },
                language: {
                  type: "string",
                  description: "Language code for captions (default: 'en')",
                  default: "en",
                },
              },
              required: ["videoId"],
            },
          },
          {
            name: "analyze_channel",
            description:
              "Deep analysis of a YouTube channel: upload frequency, content quality, subscriber metrics, recent videos, and recommendation on whether to subscribe. Perfect for evaluating educational channels.",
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

          // ========================================
          // LEARNING PATH TOOLS
          // ========================================
          {
            name: "generate_learning_path",
            description:
              "Generate a structured learning path for pre-defined topics (Flutter, MERN, DSA) with YouTube video recommendations.",
            inputSchema: {
              type: "object",
              properties: {
                goal: {
                  type: "string",
                  description: "The learning goal: 'Flutter Developer', 'MERN Stack', or 'Data Structures and Algorithms'",
                },
                level: {
                  type: "string",
                  description: "Skill level: 'beginner' or 'intermediate'",
                  enum: ["beginner", "intermediate"],
                  default: "beginner",
                },
              },
              required: ["goal"],
            },
          },
          {
            name: "get_available_paths",
            description:
              "Get a list of available pre-defined learning paths (Flutter, MERN, DSA).",
            inputSchema: {
              type: "object",
              properties: {},
            },
          },

          // ========================================
          // SMART LEARNING TOOLS (Quality-Filtered)
          // ========================================
          {
            name: "search_quality_videos",
            description:
              "Search for videos with 80%+ positive comments. Returns only high-quality, well-received educational content. Perfect for learning new topics with trusted content.",
            inputSchema: {
              type: "object",
              properties: {
                query: {
                  type: "string",
                  description: "Search query (e.g., 'React hooks tutorial')",
                },
                maxResults: {
                  type: "number",
                  description: "Maximum videos to return (default 10)",
                  default: 10,
                },
                minQualityScore: {
                  type: "number",
                  description: "Minimum quality score 0-1 (default 0.8 = 80%)",
                  default: 0.8,
                },
              },
              required: ["query"],
            },
          },
          {
            name: "generate_smart_roadmap",
            description:
              "Generate a complete learning roadmap with phases, modules, and quality-filtered video recommendations. Available topics: react, nodejs, python, javascript, dsa, devops, ml (Machine Learning/AI).",
            inputSchema: {
              type: "object",
              properties: {
                topic: {
                  type: "string",
                  description: "Topic: react, nodejs, python, javascript, dsa, devops, or ml",
                  enum: ["react", "nodejs", "python", "javascript", "dsa", "devops", "ml"],
                },
                level: {
                  type: "string",
                  description: "Skill level: beginner, intermediate, advanced",
                  enum: ["beginner", "intermediate", "advanced"],
                  default: "beginner",
                },
              },
              required: ["topic"],
            },
          },
          {
            name: "create_curated_path",
            description:
              "Create a custom curated learning path for any topic with quality-filtered videos. Best for specific technologies not in predefined roadmaps.",
            inputSchema: {
              type: "object",
              properties: {
                topic: {
                  type: "string",
                  description: "Topic to learn (e.g., 'GraphQL', 'Docker', 'TypeScript')",
                },
                subtopics: {
                  type: "array",
                  items: { type: "string" },
                  description: "Optional subtopics to cover in order",
                },
                videosPerTopic: {
                  type: "number",
                  description: "Videos per subtopic (default 3)",
                  default: 3,
                },
              },
              required: ["topic"],
            },
          },
          {
            name: "get_video_trust_score",
            description:
              "Get a detailed trust score breakdown for a video. Shows comment sentiment, engagement metrics, creator reputation, and overall trustworthiness rating.",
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
            name: "get_topic_dependencies",
            description:
              "Get prerequisites and dependencies for a topic. Shows what you should learn first and what you can learn after. Perfect for planning your learning journey.",
            inputSchema: {
              type: "object",
              properties: {
                topic: {
                  type: "string",
                  description: "Topic to get dependencies for (e.g., 'react', 'nodejs', 'dsa')",
                },
              },
              required: ["topic"],
            },
          },
          {
            name: "assess_skill_level",
            description:
              "Get skill assessment questions for a topic. Answer these to determine your current level and get personalized video recommendations.",
            inputSchema: {
              type: "object",
              properties: {
                topic: {
                  type: "string",
                  description: "Topic to assess (react, nodejs, python, javascript, dsa, devops, ml)",
                },
              },
              required: ["topic"],
            },
          },
          {
            name: "get_project_videos",
            description:
              "Get quality-filtered project tutorial videos for hands-on learning. Perfect after completing theory to build real projects.",
            inputSchema: {
              type: "object",
              properties: {
                topic: {
                  type: "string",
                  description: "Topic/technology for projects (e.g., 'React', 'Node.js')",
                },
                difficulty: {
                  type: "string",
                  description: "Project difficulty level",
                  enum: ["beginner", "intermediate", "advanced"],
                  default: "beginner",
                },
                maxResults: {
                  type: "number",
                  description: "Maximum project videos (default 5)",
                  default: 5,
                },
              },
              required: ["topic"],
            },
          },
          {
            name: "generate_interview_prep",
            description:
              "Generate interview preparation resources with quality-filtered videos covering common questions, coding challenges, and tips for a specific topic.",
            inputSchema: {
              type: "object",
              properties: {
                topic: {
                  type: "string",
                  description: "Topic for interview prep (e.g., 'React', 'JavaScript', 'DSA')",
                },
                level: {
                  type: "string",
                  description: "Position level: junior, mid, senior",
                  enum: ["junior", "mid", "senior"],
                  default: "junior",
                },
              },
              required: ["topic"],
            },
          },
          {
            name: "generate_study_plan",
            description:
              "Generate a personalized study plan with daily/weekly schedule based on your available time and learning goals.",
            inputSchema: {
              type: "object",
              properties: {
                topic: {
                  type: "string",
                  description: "Topic to study",
                },
                hoursPerDay: {
                  type: "number",
                  description: "Hours available per day for study (default 2)",
                  default: 2,
                },
                daysPerWeek: {
                  type: "number",
                  description: "Days per week available (default 5)",
                  default: 5,
                },
                totalWeeks: {
                  type: "number",
                  description: "Total weeks for the plan (default 4)",
                  default: 4,
                },
              },
              required: ["topic"],
            },
          },
          {
            name: "track_progress",
            description:
              "Track learning progress by marking videos/topics as completed and get next recommendations based on your progress.",
            inputSchema: {
              type: "object",
              properties: {
                topic: {
                  type: "string",
                  description: "Topic being learned",
                },
                completedVideos: {
                  type: "array",
                  items: { type: "string" },
                  description: "Array of completed video IDs",
                },
                currentPhase: {
                  type: "string",
                  description: "Current learning phase (e.g., 'fundamentals', 'advanced')",
                },
              },
              required: ["topic"],
            },
          },

          // ========================================
          // API KEY MANAGEMENT TOOLS
          // ========================================
          {
            name: "set_youtube_api_key",
            description:
              "Set your YouTube API key to enable all YouTube features. Get your free API key from Google Cloud Console. The key will be validated before being saved.",
            inputSchema: {
              type: "object",
              properties: {
                apiKey: {
                  type: "string",
                  description: "Your YouTube Data API v3 key from Google Cloud Console",
                },
              },
              required: ["apiKey"],
            },
          },

          {
            name: "check_api_status",
            description:
              "Check if YouTube API key is configured and working. Shows current status and instructions if not configured.",
            inputSchema: {
              type: "object",
              properties: {},
            },
          },
        ],
      };
    });

    // Register list prompts handler
    this.server.setRequestHandler(ListPromptsRequestSchema, async () => {
      return {
        prompts: this.promptManager.listPrompts(),
      };
    });

    // Register get prompt handler
    this.server.setRequestHandler(GetPromptRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      return this.promptManager.getPrompt(name, args);
    });

    // Register call tool handler
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      return await this._handleToolCall(request);
    });
  }

  async _handleToolCall(request) {
    const { name, arguments: args } = request.params;

    // Tools that DON'T require API key
    const noApiKeyRequired = [
      "set_youtube_api_key",
      "check_api_status",
      "get_available_paths",
      "get_topic_dependencies",
      "assess_skill_level"
    ];

    // Check if API key is required but not set
    if (!noApiKeyRequired.includes(name) && !hasApiKey()) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              error: true,
              message: "⚠️ YouTube API key not configured!",
              action_required: "Please set your YouTube API key first",
              how_to_fix: {
                option1: "Say: 'Set my YouTube API key to YOUR_API_KEY_HERE'",
                option2: "Use the 'set_youtube_api_key' tool with your API key",
                option3: "Say: 'Check my API status' to get setup instructions"
              },
              get_api_key: {
                step1: "Go to: https://console.cloud.google.com/apis/credentials",
                step2: "Create a project and click '+ CREATE CREDENTIALS' → 'API key'",
                step3: "Enable YouTube Data API v3",
                step4: "Copy your API key and share it with me"
              },
              attempted_tool: name
            }, null, 2)
          }
        ]
      };
    }

    try {
      let result;

      switch (name) {
        // ========================================
        // YOUTUBE TOOLS
        // ========================================
        case "search_youtube":
          result = await this.youtubeController.searchVideos(args);
          break;

        case "get_video_details":
          result = await this.youtubeController.getVideoById(args.videoId);
          break;

        case "get_channel_info":
          result = await this.youtubeController.getChannelInfo(args.channelId);
          break;

        case "get_video_comments":
          result = await this.youtubeController.getVideoComments(args);
          break;

        case "get_video_timestamps":
          result = await this.youtubeController.getVideoTimestamps(args);
          break;

        case "analyze_video":
          result = await this.youtubeController.analyzeVideo(args);
          break;

        // ========================================
        // PLAYLIST TOOLS
        // ========================================
        case "get_playlist_videos":
          result = await this.youtubeController.getPlaylistVideos(args);
          break;

        case "analyze_playlist":
          result = await this.youtubeController.analyzePlaylist(args);
          break;

        // ========================================
        // COMPARISON & DISCOVERY TOOLS
        // ========================================
        case "compare_videos":
          result = await this.youtubeController.compareVideos(args);
          break;

        case "get_related_videos":
          result = await this.youtubeController.getRelatedVideos(args);
          break;

        // ========================================
        // TRANSCRIPT & CHANNEL TOOLS
        // ========================================
        case "get_video_transcript":
          result = await this.youtubeController.getVideoTranscript(args);
          break;

        case "get_full_transcript":
          result = await this.youtubeController.getFullTranscript(args);
          break;

        case "analyze_channel":
          result = await this.youtubeController.analyzeChannel(args);
          break;

        // ========================================
        // LEARNING PATH TOOLS
        // ========================================
        case "generate_learning_path":
          result = await this.learningPathController.generatePath(args);
          break;

        case "get_available_paths":
          result = this.learningPathController.getAvailablePaths();
          break;



        // ========================================
        // SMART LEARNING TOOLS
        // ========================================
        case "search_quality_videos":
          result = await this.smartLearningController.searchQualityVideos(args);
          break;

        case "generate_smart_roadmap":
          result = await this.smartLearningController.generateSmartRoadmap(args);
          break;

        case "create_curated_path":
          result = await this.smartLearningController.createCuratedPath(args);
          break;

        case "get_video_trust_score":
          result = await this.smartLearningController.getVideoTrustScore(args);
          break;

        case "get_topic_dependencies":
          result = await this.smartLearningController.getTopicDependencies(args);
          break;

        case "assess_skill_level":
          result = await this.smartLearningController.assessSkillLevel(args);
          break;

        case "get_project_videos":
          result = await this.smartLearningController.getProjectVideos(args);
          break;

        case "generate_interview_prep":
          result = await this.smartLearningController.generateInterviewPrep(args);
          break;

        case "generate_study_plan":
          result = await this.smartLearningController.generateStudyPlan(args);
          break;

        case "track_progress":
          result = await this.smartLearningController.trackProgress(args);
          break;

        // ========================================
        // API KEY MANAGEMENT
        // ========================================
        case "set_youtube_api_key":
          result = await this._setApiKey(args.apiKey);
          break;

        case "check_api_status":
          result = await this._checkApiStatus();
          break;

        default:
          result = {
            error: true,
            message: `Unknown tool: ${name}`,
            availableTools: [
              // YouTube Tools
              "search_youtube",
              "get_video_details",
              "get_channel_info",
              "get_video_comments",
              "get_video_timestamps",
              "analyze_video",
              // Playlist Tools
              "get_playlist_videos",
              "analyze_playlist",
              // Comparison & Discovery
              "compare_videos",
              "get_related_videos",
              // Transcript & Channel
              "get_video_transcript",
              "get_full_transcript",
              "analyze_channel",
              // Learning Paths
              "generate_learning_path",
              "get_available_paths",
              // Smart Learning (Quality-Filtered)
              "search_quality_videos",
              "generate_smart_roadmap",
              "create_curated_path",
              "get_video_trust_score",
              "get_topic_dependencies",
              "assess_skill_level",
              "get_project_videos",
              "generate_interview_prep",
              "generate_study_plan",
              "track_progress",
              // API Management
              "set_youtube_api_key",
              "check_api_status"
            ]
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

  // Set and validate YouTube API key
  async _setApiKey(apiKey) {
    if (!apiKey || apiKey.trim() === "") {
      return {
        success: false,
        error: "API key cannot be empty",
        instructions: this._getApiKeyInstructions()
      };
    }

    // Validate the API key by making a test request
    try {
      const response = await axios.get(`${config.youtube.apiBase}/videos`, {
        params: {
          key: apiKey,
          id: "dQw4w9WgXcQ", // Test with a known video
          part: "snippet"
        }
      });

      if (response.data.items && response.data.items.length > 0) {
        // API key is valid, save it
        setApiKey(apiKey);
        return {
          success: true,
          message: "✅ YouTube API key validated and saved successfully!",
          status: "active",
          testResult: {
            videoFound: response.data.items[0].snippet.title,
            channel: response.data.items[0].snippet.channelTitle
          },
          note: "You can now use all YouTube features. This key is stored for this session only."
        };
      } else {
        return {
          success: false,
          error: "API key seems valid but returned no results",
          instructions: this._getApiKeyInstructions()
        };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error?.message || error.message;
      return {
        success: false,
        error: `API key validation failed: ${errorMessage}`,
        possibleIssues: [
          "API key may be invalid or expired",
          "YouTube Data API v3 may not be enabled for your project",
          "API key may have restrictions that block this request"
        ],
        instructions: this._getApiKeyInstructions()
      };
    }
  }

  // Check current API status
  async _checkApiStatus() {
    const hasKey = hasApiKey();
    const currentKey = getApiKey();

    if (!hasKey) {
      return {
        status: "not_configured",
        message: "⚠️ YouTube API key is not configured",
        instructions: this._getApiKeyInstructions(),
        action: "Use the 'set_youtube_api_key' tool to configure your API key"
      };
    }

    // Test if the key works
    try {
      const response = await axios.get(`${config.youtube.apiBase}/videos`, {
        params: {
          key: currentKey,
          id: "dQw4w9WgXcQ",
          part: "snippet"
        }
      });

      if (response.data.items && response.data.items.length > 0) {
        return {
          status: "active",
          message: "✅ YouTube API is configured and working!",
          keyPreview: `${currentKey.substring(0, 10)}...${currentKey.substring(currentKey.length - 4)}`,
          testResult: "Successfully fetched video data",
          availableFeatures: [
            "Search YouTube videos",
            "Get video details & comments",
            "Analyze videos & channels",
            "Quality-filtered learning paths",
            "Smart roadmaps & study plans"
          ]
        };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error?.message || error.message;
      return {
        status: "error",
        message: "❌ YouTube API key is configured but not working",
        error: errorMessage,
        keyPreview: `${currentKey.substring(0, 10)}...`,
        action: "Please set a new valid API key using 'set_youtube_api_key'"
      };
    }
  }

  // Get API key setup instructions
  _getApiKeyInstructions() {
    return {
      title: "How to get a YouTube API Key",
      steps: [
        "1. Go to Google Cloud Console: https://console.cloud.google.com/",
        "2. Create a new project or select an existing one",
        "3. Go to 'APIs & Services' → 'Credentials'",
        "4. Click '+ CREATE CREDENTIALS' → 'API key'",
        "5. Copy your new API key",
        "6. Enable YouTube Data API v3: https://console.cloud.google.com/apis/library/youtube.googleapis.com",
        "7. Use 'set_youtube_api_key' tool with your new key"
      ],
      note: "The API key is free and gives you 10,000 quota units per day"
    };
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error(`${config.server.name} v${config.server.version} running on stdio`);
  }
}
