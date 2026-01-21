/**
 * Configuration Management
 * Centralized configuration for the MCP server
 */

export const config = {
  youtube: {
    apiKey: process.env.YOUTUBE_API_KEY || "AIzaSyBA5WlBam5VRud8lvAdFnIjGsho9g-WW7w",
    apiBase: "https://www.googleapis.com/youtube/v3",
    defaultMaxResults: 5,
    minViews: 1000,
  },
  
  server: {
    name: "youtube-learning-path-server",
    version: "1.0.0",
  },
  
  learning: {
    defaultLevel: "beginner",
    availableLevels: ["beginner", "intermediate", "advanced"],
    videosPerTopic: 2,
  },
};
