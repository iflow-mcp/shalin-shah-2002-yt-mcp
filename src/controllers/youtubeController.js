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

  /**
   * Get comments for a video to judge quality
   */
  async getVideoComments(args) {
    const { videoId, maxResults = 20 } = args;

    if (!videoId || typeof videoId !== "string") {
      return ErrorHandler.createValidationError(
        "videoId is required and must be a string",
        "videoId"
      );
    }

    try {
      const comments = await this.service.getVideoComments(videoId, maxResults);
      return {
        videoId: videoId,
        ...comments,
      };
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.getVideoComments");
    }
  }

  /**
   * Get timestamps/chapters from video description
   */
  async getVideoTimestamps(args) {
    const { videoId } = args;

    if (!videoId || typeof videoId !== "string") {
      return ErrorHandler.createValidationError(
        "videoId is required and must be a string",
        "videoId"
      );
    }

    try {
      const timestamps = await this.service.getVideoTimestamps(videoId);
      return timestamps;
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.getVideoTimestamps");
    }
  }

  /**
   * Analyze a video comprehensively (details + comments + timestamps + recommendation)
   */
  async analyzeVideo(args) {
    const { videoId, maxComments = 15 } = args;

    if (!videoId || typeof videoId !== "string") {
      return ErrorHandler.createValidationError(
        "videoId is required and must be a string",
        "videoId"
      );
    }

    try {
      const analysis = await this.service.analyzeVideo(videoId, maxComments);
      return analysis;
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.analyzeVideo");
    }
  }

  // ========================================
  // PLAYLIST SUPPORT
  // ========================================

  /**
   * Get all videos from a playlist
   */
  async getPlaylistVideos(args) {
    const { playlistId, maxResults = 50 } = args;

    if (!playlistId || typeof playlistId !== "string") {
      return ErrorHandler.createValidationError(
        "playlistId is required and must be a string",
        "playlistId"
      );
    }

    try {
      const videos = await this.service.getPlaylistVideos(playlistId, maxResults);
      return videos;
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.getPlaylistVideos");
    }
  }

  /**
   * Analyze an entire playlist
   */
  async analyzePlaylist(args) {
    const { playlistId } = args;

    if (!playlistId || typeof playlistId !== "string") {
      return ErrorHandler.createValidationError(
        "playlistId is required and must be a string",
        "playlistId"
      );
    }

    try {
      const analysis = await this.service.analyzePlaylist(playlistId);
      return analysis;
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.analyzePlaylist");
    }
  }

  // ========================================
  // VIDEO COMPARISON
  // ========================================

  /**
   * Compare multiple videos side by side
   */
  async compareVideos(args) {
    const { videoIds } = args;

    if (!videoIds || !Array.isArray(videoIds)) {
      return ErrorHandler.createValidationError(
        "videoIds is required and must be an array",
        "videoIds"
      );
    }

    if (videoIds.length < 2) {
      return ErrorHandler.createValidationError(
        "At least 2 video IDs are required for comparison",
        "videoIds"
      );
    }

    if (videoIds.length > 5) {
      return ErrorHandler.createValidationError(
        "Maximum 5 videos can be compared at once",
        "videoIds"
      );
    }

    try {
      const comparison = await this.service.compareVideos(videoIds);
      return comparison;
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.compareVideos");
    }
  }

  // ========================================
  // TRANSCRIPT/CAPTIONS
  // ========================================

  /**
   * Get video transcript/captions info
   */
  async getVideoTranscript(args) {
    const { videoId, language = "en" } = args;

    if (!videoId || typeof videoId !== "string") {
      return ErrorHandler.createValidationError(
        "videoId is required and must be a string",
        "videoId"
      );
    }

    try {
      const transcript = await this.service.getVideoTranscript(videoId, language);
      return transcript;
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.getVideoTranscript");
    }
  }

  // ========================================
  // CHANNEL ANALYSIS
  // ========================================

  /**
   * Deep analysis of a YouTube channel
   */
  async analyzeChannel(args) {
    const { channelId } = args;

    if (!channelId || typeof channelId !== "string") {
      return ErrorHandler.createValidationError(
        "channelId is required and must be a string",
        "channelId"
      );
    }

    try {
      const analysis = await this.service.analyzeChannel(channelId);
      return analysis;
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.analyzeChannel");
    }
  }

  // ========================================
  // RELATED VIDEOS
  // ========================================

  /**
   * Get related videos
   */
  async getRelatedVideos(args) {
    const { videoId, maxResults = 10 } = args;

    if (!videoId || typeof videoId !== "string") {
      return ErrorHandler.createValidationError(
        "videoId is required and must be a string",
        "videoId"
      );
    }

    try {
      const related = await this.service.getRelatedVideos(videoId, maxResults);
      return related;
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.getRelatedVideos");
    }
  }

  // ========================================
  // TRANSCRIPT
  // ========================================

  /**
   * Get full transcript/captions from a video
   */
  async getFullTranscript(args) {
    const { videoId, language = "en" } = args;

    if (!videoId || typeof videoId !== "string") {
      return ErrorHandler.createValidationError(
        "videoId is required and must be a string",
        "videoId"
      );
    }

    try {
      const transcript = await this.service.getTranscript(videoId, language);
      return transcript;
    } catch (error) {
      return ErrorHandler.handle(error, "YouTubeController.getFullTranscript");
    }
  }
}
