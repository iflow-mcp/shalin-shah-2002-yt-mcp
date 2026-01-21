## Software Requirement Specification (SRS)

**Project Title:** Learning Path Generator MCP Server
**Version:** 1.0
**Author:** Shalin

---

### 1. Introduction

#### 1.1 Purpose

The purpose of this system is to provide a structured, AI-consumable learning roadmap from YouTube content. It converts an unorganized set of videos into a guided, week-wise curriculum for any skill (e.g., Flutter, MERN, DSA).

#### 1.2 Scope

The system acts as an MCP (Model Context Protocol) server that:

* Accepts a learning goal
* Searches YouTube using the YouTube Data API
* Filters and ranks high-quality educational content
* Groups videos into a structured learning path
* Returns machine-readable JSON for AI consumption

This server does **not** host videos. It only organizes publicly available YouTube content.

#### 1.3 Target Users

* AI agents / LLM clients
* Students and self-learners
* Ed-tech platforms
* Developers integrating AI learning assistants

---

### 2. System Overview

The MCP server exposes a tool:

```
POST /mcp/learning-path
```

Input:

```json
{
  "goal": "Flutter Developer",
  "level": "beginner"
}
```

Output:

```json
{
  "goal": "Flutter Developer",
  "level": "beginner",
  "duration": "6 weeks",
  "path": [
    {
      "week": 1,
      "title": "Dart Fundamentals",
      "videos": [
        {
          "title": "Dart Basics for Beginners",
          "channel": "XYZ",
          "url": "https://youtube.com/...",
          "views": 120000
        }
      ]
    }
  ]
}
```

---

### 3. Functional Requirements

| ID   | Requirement                                                       |
| ---- | ----------------------------------------------------------------- |
| FR-1 | System shall accept a learning goal and skill level               |
| FR-2 | System shall map goals to predefined topic trees                  |
| FR-3 | System shall query YouTube API per topic                          |
| FR-4 | System shall filter videos by quality (views, recency, relevance) |
| FR-5 | System shall remove duplicates and low-value results              |
| FR-6 | System shall group topics into weekly modules                     |
| FR-7 | System shall return structured JSON                               |
| FR-8 | System shall handle invalid inputs gracefully                     |
| FR-9 | System shall be deterministic and reproducible                    |

---

### 4. Non-Functional Requirements

* **Performance:** Response time < 3 seconds per request
* **Scalability:** Must support concurrent API calls
* **Security:** API key stored in environment variables
* **Reliability:** Graceful failure on YouTube API errors
* **Maintainability:** Topic trees configurable in JSON
* **Extensibility:** Easy to add new domains (DSA, DevOps, AI)

---

### 5. System Architecture

* Node.js server (Express)
* YouTube Data API v3
* MCP-compatible JSON responses
* Modular components:

  * `topicMapper`
  * `youtubeFetcher`
  * `ranker`
  * `pathBuilder`

Flow:

```
Client → MCP Endpoint → Topic Mapper → YouTube API  
       → Filter & Rank → Path Builder → JSON Response
```

---

### 6. Constraints

* Dependent on YouTube API quota
* Requires valid API key
* Internet connectivity required
* Limited to publicly available videos

---

### 7. Future Enhancements

* User personalization (time per day, pace)
* Feedback loop (mark completed, skip)
* Multi-language learning paths
* Skill assessment integration
* Offline export (PDF roadmap)

---

This SRS defines a **production-grade AI tool**, not a demo.
It positions your project as an **ed-tech system component**, not just an API wrapper.
