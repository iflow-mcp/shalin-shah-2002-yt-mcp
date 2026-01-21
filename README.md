# YouTube Learning Path MCP Server (MVC Architecture)

A production-ready MCP server built with Model-View-Controller architecture for generating structured learning paths from YouTube content.

## 🏗️ Architecture

```
src/
├── controllers/     # Handle requests and coordinate responses
│   ├── learningPathController.js
│   └── youtubeController.js
├── models/          # Data structures and business entities
│   ├── LearningPath.js
│   └── TopicTree.js
├── services/        # Business logic and external API interactions
│   ├── youtubeService.js
│   └── learningPathService.js
├── config/          # Configuration management
│   └── config.js
├── utils/           # Helper functions and utilities
│   ├── videoFormatter.js
│   └── errorHandler.js
└── server.js        # MCP server setup
```

## 📋 Features

- ✅ MVC Architecture
- ✅ 5 MCP Tools (generate_learning_path, search_youtube, get_video_details, get_available_paths, get_channel_info)
- ✅ YouTube Data API v3 Integration
- ✅ Quality filtering and ranking
- ✅ Error handling and validation
- ✅ Multiple learning paths (Flutter, MERN, DSA)
- ✅ Beginner and Intermediate levels

## 🚀 Installation

```bash
npm install
```

## 🎯 Usage

### Start Server
```bash
npm start
```

### Development Mode (with auto-reload)
```bash
npm run dev
```

## 🔧 Configuration with Claude Desktop

Add to `%APPDATA%\Claude\claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "youtube-learning": {
      "command": "node",
      "args": ["d:\\S_Projects\\Yt-MCP\\index.js"]
    }
  }
}
```

## 🛠️ Available Tools

### 1. generate_learning_path
Generate a complete learning curriculum with curated videos.

**Input:**
```json
{
  "goal": "Flutter Developer",
  "level": "beginner"
}
```

### 2. search_youtube
Search for videos with detailed statistics.

**Input:**
```json
{
  "query": "Flutter tutorial",
  "maxResults": 10
}
```

### 3. get_video_details
Get details about a specific video.

**Input:**
```json
{
  "videoId": "dQw4w9WgXcQ"
}
```

### 4. get_available_paths
List all available learning paths and levels.

### 5. get_channel_info
Get channel statistics and information.

**Input:**
```json
{
  "channelId": "UCwXdFgeE9KYzlDdR7TG9cMw"
}
```

## 📦 Dependencies

- `@modelcontextprotocol/sdk` - Official Anthropic MCP SDK
- `axios` - HTTP client for YouTube API

## 🔑 API Key

Configured in `.env` or hardcoded in `src/config/config.js`

## 📚 Supported Learning Paths

- **Flutter Developer** (beginner, intermediate)
- **MERN Stack** (beginner, intermediate)
- **Data Structures and Algorithms** (beginner, intermediate)

## 📁 Project Structure

```
Yt-MCP/
├── src/
│   ├── controllers/
│   │   ├── learningPathController.js
│   │   └── youtubeController.js
│   ├── models/
│   │   ├── LearningPath.js
│   │   └── TopicTree.js
│   ├── services/
│   │   ├── youtubeService.js
│   │   └── learningPathService.js
│   ├── config/
│   │   └── config.js
│   ├── utils/
│   │   ├── videoFormatter.js
│   │   └── errorHandler.js
│   └── server.js
├── index.js
├── package.json
├── .env
├── .gitignore
└── README.md
```

## 🎓 Example Usage

After configuring with Claude Desktop, you can ask:

- "Generate a learning path for Flutter Developer at beginner level"
- "Search YouTube for React hooks tutorials"
- "Get details about video with ID dQw4w9WgXcQ"
- "What learning paths are available?"
- "Get channel info for UCwXdFgeE9KYzlDdR7TG9cMw"
