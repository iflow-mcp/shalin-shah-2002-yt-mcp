/**
 * Configuration Management
 * Centralized configuration for the MCP server
 */

// Runtime API key storage (can be set via tool)
let runtimeApiKey = process.env.YOUTUBE_API_KEY || null;

// Function to get current API key
export function getApiKey() {
  return runtimeApiKey;
}

// Function to set API key at runtime (from Claude interface)
export function setApiKey(newKey) {
  runtimeApiKey = newKey;
  config.youtube.apiKey = newKey;
  return true;
}

// Function to check if API key is configured
export function hasApiKey() {
  return !!runtimeApiKey;
}

export const config = {
  youtube: {
    get apiKey() {
      return runtimeApiKey;
    },
    set apiKey(value) {
      runtimeApiKey = value;
    },
    apiBase: "https://www.googleapis.com/youtube/v3",
    defaultMaxResults: 5,
    minViews: 1000,
  },
  
  server: {
    name: "learnflow-ai",
    version: "2.0.0",
    description: "Your AI-Powered Learning Companion | Learn. Build. Play.",
  },
  
  learning: {
    defaultLevel: "beginner",
    availableLevels: ["beginner", "intermediate", "advanced"],
    videosPerTopic: 2,
  },

  // Prompt configuration
  prompts: {
    enabled: true,
    defaults: {
      timeCommitment: "10",
      learningStyle: "mixed",
      outputFormat: "detailed",
      companyType: "any",
    },
  },
};

