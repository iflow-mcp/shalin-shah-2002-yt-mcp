/**
 * Controller: YouTube Controller
 * Handles YouTube search and video retrieval requests
 */

import { YouTubeService } from "../services/youtubeService.js";
import { VideoFormatter } from "../utils/videoFormatter.js";
import { ErrorHandler } from "../utils/errorHandler.js";

export class YouTubeController {
  constructor() {
    this.service = new YouTubeService();
  }

  async searchVideos(args) {
    const { query, maxResults = 10 } = args;

    // Validation
    if (!query || typeof query !== "string" || query.trim() === "") {
      return ErrorHandler.createValidationError(
        "Query is required and must be a non-empty string",
        "query"
      );
    }

    if (typeof maxResults !== "number" || maxResults < 1 || maxResults > 50) {
      return ErrorHandler.createValidationError(
        "maxResults must be a number between 1 and 50",
        "maxResults"
      );
    }

    try {
      const videoDetails = await this.service.searchWithDetails(
        query,
        maxResults
      );

      const formattedVideos = videoDetails.map(video =>
        VideoFormatter.format(video)
      );

      return {
        query: query,
        totalResults: formattedVideos.length,
        videos: formattedVideos,
      };
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.searchVideos");
    }
  }

  async getVideoById(videoId) {
    if (!videoId || typeof videoId !== "string") {
      return ErrorHandler.createValidationError(
        "videoId is required and must be a string",
        "videoId"
      );
    }

    try {
      const videoDetails = await this.service.getVideoDetails([videoId]);
      
      if (videoDetails.length === 0) {
        return ErrorHandler.createNotFoundError("Video");
      }

      return VideoFormatter.format(videoDetails[0]);
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.getVideoById");
    }
  }

  async getChannelInfo(channelId) {
    if (!channelId || typeof channelId !== "string") {
      return ErrorHandler.createValidationError(
        "channelId is required and must be a string",
        "channelId"
      );
    }

    try {
      const channelInfo = await this.service.getChannelInfo(channelId);
      
      if (!channelInfo) {
        return ErrorHandler.createNotFoundError("Channel");
      }

      return {
        channelId: channelInfo.id,
        title: channelInfo.snippet.title,
        description: channelInfo.snippet.description,
        thumbnail: channelInfo.snippet.thumbnails?.medium?.url || "",
        subscribers: channelInfo.statistics?.subscriberCount || 0,
        videoCount: channelInfo.statistics?.videoCount || 0,
        viewCount: channelInfo.statistics?.viewCount || 0,
      };
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.getChannelInfo");
    }
  }
}
