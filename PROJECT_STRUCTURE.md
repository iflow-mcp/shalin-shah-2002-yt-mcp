# YouTube Learning Path MCP Server - Project Structure

## 📂 Complete MVC Architecture

### Root Files
- `index.js` - Entry point that bootstraps the server
- `package.json` - Project dependencies and scripts
- `.env` - Environment variables (YouTube API key)
- `.gitignore` - Git ignore rules
- `README.md` - Project documentation
- `SRS.md` - Software Requirements Specification

### Source Directory (`src/`)

#### 🎮 Controllers (`src/controllers/`)
Handle incoming requests and coordinate responses between services and the MCP server.

- **`learningPathController.js`**
  - `generatePath(args)` - Generates learning paths
  - `getAvailablePaths()` - Lists available paths
  - `getPathInfo(goal)` - Gets path details
  - Validates inputs and handles errors

- **`youtubeController.js`**
  - `searchVideos(args)` - Searches YouTube
  - `getVideoById(videoId)` - Gets video details
  - `getChannelInfo(channelId)` - Gets channel info
  - Validates inputs and formats responses

#### 📊 Models (`src/models/`)
Define data structures and business entities.

- **`TopicTree.js`**
  - Stores learning path curriculum trees
  - `getTree(goal, level)` - Retrieves curriculum
  - `getAvailablePaths()` - Lists paths
  - `getAvailableLevels(goal)` - Lists levels per path
  - Contains: Flutter, MERN, DSA paths

- **`LearningPath.js`**
  - `LearningPath` class - Main curriculum structure
  - `WeekModule` class - Weekly learning modules
  - `toJSON()` methods for serialization
  - Tracks creation time and metadata

#### 🔧 Services (`src/services/`)
Contain business logic and external API interactions.

- **`youtubeService.js`**
  - `search(query, maxResults)` - YouTube search API
  - `getVideoDetails(videoIds)` - Fetch video stats
  - `searchWithDetails(query, maxResults)` - Combined search
  - `getChannelInfo(channelId)` - Channel API
  - Handles all YouTube API v3 calls

- **`learningPathService.js`**
  - `generate(goal, level)` - Main path generation
  - `_getVideosForWeek(topics)` - Video aggregation
  - `getAvailablePaths()` - Path listing
  - `getPathInfo(goal)` - Path information
  - Orchestrates video fetching and filtering

#### ⚙️ Config (`src/config/`)
Centralized configuration management.

- **`config.js`**
  - YouTube API settings (key, base URL, defaults)
  - Server metadata (name, version)
  - Learning settings (levels, videos per topic)
  - Environment variable handling

#### 🛠️ Utils (`src/utils/`)
Helper functions and utilities.

- **`videoFormatter.js`**
  - `format(video)` - Formats video data
  - `filterByQuality(videos, minViews)` - Quality filter
  - `sortByViews(videos)` - Sort by views
  - `sortByRelevance(videos)` - Smart sorting
  - `removeDuplicates(videos)` - Deduplication
  - `limitResults(videos, limit)` - Result limiting

- **`errorHandler.js`**
  - `handle(error, context)` - General error handling
  - `createValidationError(message, field)` - Validation errors
  - `createNotFoundError(resource)` - 404 errors
  - Standardized error responses

#### 🌐 Server (`src/server.js`)
Main MCP server implementation.

- **`MCPServer` class**
  - Initializes controllers
  - Registers MCP tool handlers
  - Routes tool calls to controllers
  - Handles server lifecycle
  - Exposes 5 MCP tools

## 🔌 MCP Tools Exposed

1. **generate_learning_path**
   - Input: `{ goal: string, level: string }`
   - Output: Week-by-week curriculum with videos

2. **search_youtube**
   - Input: `{ query: string, maxResults: number }`
   - Output: Video list with statistics

3. **get_video_details**
   - Input: `{ videoId: string }`
   - Output: Detailed video information

4. **get_available_paths**
   - Input: `{}`
   - Output: List of paths and levels

5. **get_channel_info**
   - Input: `{ channelId: string }`
   - Output: Channel statistics

## 📦 Dependencies

```json
{
  "@modelcontextprotocol/sdk": "^1.0.4",
  "axios": "^1.7.9"
}
```

## 🚀 Running the Server

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

## 🔗 Data Flow

```
User Request
    ↓
MCP Server (server.js)
    ↓
Controller (learningPathController.js / youtubeController.js)
    ↓
Service (learningPathService.js / youtubeService.js)
    ↓
Model (TopicTree.js / LearningPath.js)
    ↓
Utils (videoFormatter.js / errorHandler.js)
    ↓
YouTube API v3
    ↓
Response (JSON)
```

## 🎯 Key Features

✅ **Separation of Concerns** - Each layer has a specific responsibility
✅ **Scalability** - Easy to add new paths, tools, or features
✅ **Maintainability** - Clear structure and organization
✅ **Error Handling** - Centralized error management
✅ **Validation** - Input validation at controller level
✅ **Reusability** - Utility functions for common operations
✅ **Configurability** - Centralized configuration
✅ **API Integration** - Clean YouTube API abstraction
