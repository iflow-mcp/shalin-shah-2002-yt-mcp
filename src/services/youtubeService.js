/**
 * Service: YouTube API Service
 * Handles all YouTube API interactions
 */

import axios from "axios";
import { config } from "../config/config.js";
import { ErrorHandler } from "../utils/errorHandler.js";

export class YouTubeService {
  constructor() {
    this.apiKey = config.youtube.apiKey;
    this.apiBase = config.youtube.apiBase;
  }

  async search(query, maxResults = config.youtube.defaultMaxResults) {
    try {
      const response = await axios.get(`${this.apiBase}/search`, {
        params: {
          part: "snippet",
          q: query,
          type: "video",
          maxResults: maxResults,
          order: "relevance",
          videoDuration: "medium", // Filter out very short videos
          videoEmbeddable: true,
          key: this.apiKey,
        },
      });

      return response.data.items || [];
    } catch (error) {
      console.error(`YouTube Search API error: ${error.message}`);
      return [];
    }
  }

  async getVideoDetails(videoIds) {
    if (!videoIds || videoIds.length === 0) return [];

    try {
      const response = await axios.get(`${this.apiBase}/videos`, {
        params: {
          part: "snippet,statistics,contentDetails",
          id: Array.isArray(videoIds) ? videoIds.join(",") : videoIds,
          key: this.apiKey,
        },
      });

      return response.data.items || [];
    } catch (error) {
      throw ErrorHandler.handle(error, "YouTubeService.getVideoDetails");
    }
  }

  async searchWithDetails(query, maxResults = 5) {
    try {
      const searchResults = await this.search(query, maxResults);
      
      if (searchResults.length === 0) {
        return [];
      }

      const videoIds = searchResults.map(item => item.id.videoId);
      const videoDetails = await this.getVideoDetails(videoIds);

      return videoDetails;
    } catch (error) {
      throw ErrorHandler.handle(error, "YouTubeService.searchWithDetails");
    }
  }

  async getChannelInfo(channelId) {
    try {
      const response = await axios.get(`${this.apiBase}/channels`, {
        params: {
          part: "snippet,statistics",
          id: channelId,
          key: this.apiKey,
        },
      });

      return response.data.items?.[0] || null;
    } catch (error) {
      throw ErrorHandler.handle(error, "YouTubeService.getChannelInfo");
    }
  }
}
