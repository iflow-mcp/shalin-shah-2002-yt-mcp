# YouTube Learning Path API - Testing Guide

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the API Server
```bash
npm run api
```

### 3. Open Swagger UI
Navigate to: **http://localhost:3000/api-docs**

## 📚 Swagger UI Interface

The Swagger UI provides an interactive interface where you can:
- ✅ View all available endpoints
- ✅ See request/response schemas
- ✅ Test API calls directly in the browser
- ✅ View example responses
- ✅ Download OpenAPI specification

## 🔗 Available Endpoints

### System Endpoints

#### 1. API Information
- **URL**: `GET http://localhost:3000/`
- **Description**: Get API overview and available endpoints

#### 2. Health Check
- **URL**: `GET http://localhost:3000/health`
- **Description**: Check if the API is running

### Learning Path Endpoints

#### 3. Generate Learning Path
- **URL**: `POST http://localhost:3000/api/learning-path`
- **Body**:
```json
{
  "goal": "Flutter Developer",
  "level": "beginner"
}
```
- **Description**: Generate a complete week-by-week learning path

**Example using curl:**
```bash
curl -X POST http://localhost:3000/api/learning-path \
  -H "Content-Type: application/json" \
  -d '{"goal":"Flutter Developer","level":"beginner"}'
```

#### 4. Get Available Paths
- **URL**: `GET http://localhost:3000/api/learning-path/available`
- **Description**: List all available learning paths and levels

**Example using curl:**
```bash
curl http://localhost:3000/api/learning-path/available
```

#### 5. Get Path Info
- **URL**: `GET http://localhost:3000/api/learning-path/info/{goal}`
- **Example**: `GET http://localhost:3000/api/learning-path/info/Flutter Developer`
- **Description**: Get information about a specific learning path

**Example using curl:**
```bash
curl "http://localhost:3000/api/learning-path/info/Flutter%20Developer"
```

### YouTube Endpoints

#### 6. Search YouTube
- **URL**: `POST http://localhost:3000/api/youtube/search`
- **Body**:
```json
{
  "query": "Flutter tutorial",
  "maxResults": 10
}
```
- **Description**: Search YouTube videos with statistics

**Example using curl:**
```bash
curl -X POST http://localhost:3000/api/youtube/search \
  -H "Content-Type: application/json" \
  -d '{"query":"Flutter tutorial","maxResults":10}'
```

#### 7. Get Video Details
- **URL**: `GET http://localhost:3000/api/youtube/video/{videoId}`
- **Example**: `GET http://localhost:3000/api/youtube/video/dQw4w9WgXcQ`
- **Description**: Get detailed information about a specific video

**Example using curl:**
```bash
curl http://localhost:3000/api/youtube/video/dQw4w9WgXcQ
```

#### 8. Get Channel Info
- **URL**: `GET http://localhost:3000/api/youtube/channel/{channelId}`
- **Example**: `GET http://localhost:3000/api/youtube/channel/UCwXdFgeE9KYzlDdR7TG9cMw`
- **Description**: Get channel statistics and information

**Example using curl:**
```bash
curl http://localhost:3000/api/youtube/channel/UCwXdFgeE9KYzlDdR7TG9cMw
```

## 🧪 Testing Scenarios

### Scenario 1: Generate a Learning Path for Beginners

1. Open Swagger UI: http://localhost:3000/api-docs
2. Navigate to "Learning Paths" section
3. Click on `POST /api/learning-path`
4. Click "Try it out"
5. Use this request body:
```json
{
  "goal": "MERN Stack",
  "level": "beginner"
}
```
6. Click "Execute"
7. View the generated curriculum with videos

### Scenario 2: Search for Videos

1. Navigate to "YouTube" section
2. Click on `POST /api/youtube/search`
3. Click "Try it out"
4. Use this request body:
```json
{
  "query": "React hooks tutorial",
  "maxResults": 5
}
```
5. Click "Execute"
6. View the video results with statistics

### Scenario 3: Check Available Paths

1. Navigate to "Learning Paths" section
2. Click on `GET /api/learning-path/available`
3. Click "Try it out"
4. Click "Execute"
5. View all available paths and levels

## 🎯 Supported Learning Paths

- **Flutter Developer** (beginner, intermediate)
- **MERN Stack** (beginner, intermediate)
- **Data Structures and Algorithms** (beginner, intermediate)

## 📊 Response Examples

### Learning Path Response
```json
{
  "goal": "Flutter Developer",
  "level": "beginner",
  "duration": "6 weeks",
  "totalWeeks": 6,
  "totalVideos": 24,
  "path": [
    {
      "week": 1,
      "title": "Dart Fundamentals",
      "topics": ["Dart basics", "Dart programming tutorial"],
      "videoCount": 4,
      "videos": [
        {
          "videoId": "abc123",
          "title": "Dart Programming Tutorial",
          "channel": "Flutter Official",
          "url": "https://www.youtube.com/watch?v=abc123",
          "views": 150000,
          "likes": 5000,
          "publishedAt": "2025-01-01T00:00:00Z",
          "thumbnail": "https://i.ytimg.com/vi/abc123/mqdefault.jpg"
        }
      ]
    }
  ],
  "createdAt": "2026-01-20T10:30:00Z"
}
```

### Video Search Response
```json
{
  "query": "Flutter tutorial",
  "totalResults": 10,
  "videos": [
    {
      "videoId": "xyz789",
      "title": "Complete Flutter Tutorial",
      "channel": "CodeWithAndrea",
      "url": "https://www.youtube.com/watch?v=xyz789",
      "views": 500000,
      "likes": 15000,
      "comments": 800,
      "publishedAt": "2025-06-15T12:00:00Z",
      "thumbnail": "https://i.ytimg.com/vi/xyz789/mqdefault.jpg",
      "description": "Learn Flutter from scratch..."
    }
  ]
}
```

## 🛠️ Development Commands

```bash
# Start MCP server (stdio)
npm start

# Start REST API server with Swagger UI
npm run api

# Development mode with auto-reload
npm run api:dev
```

## 🔍 Debugging

### Check Server Status
```bash
curl http://localhost:3000/health
```

### View API Documentation
Open in browser: http://localhost:3000/api-docs

### Test with Postman
Import the OpenAPI spec from: http://localhost:3000/api-docs

## 💡 Tips

1. **Use Swagger UI** - It's the easiest way to test all endpoints
2. **Check Response Codes** - 200 (success), 400 (validation error), 404 (not found)
3. **View Examples** - Swagger UI shows example requests and responses
4. **Test Incrementally** - Start with simple endpoints like `/health` and `/api/learning-path/available`

## 🚨 Common Issues

### Port Already in Use
If port 3000 is busy, change it:
```bash
PORT=4000 npm run api
```

### YouTube API Rate Limits
The API uses your YouTube API key. Be mindful of rate limits.

### No Videos Returned
Check your internet connection and YouTube API key configuration.

## 📞 Support

For issues or questions:
1. Check the Swagger documentation
2. Review this testing guide
3. Check the console logs for errors
