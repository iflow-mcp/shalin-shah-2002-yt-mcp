/**
 * Service: YouTube API Service
 * Handles all YouTube API interactions
 */

import axios from "axios";
import ytdl from "@distube/ytdl-core";
import { config } from "../config/config.js";
import { ErrorHandler } from "../utils/errorHandler.js";

export class YouTubeService {
  constructor() {
    this.apiKey = config.youtube.apiKey;
    this.apiBase = config.youtube.apiBase;
  }

  // Fetch transcript using ytdl-core for reliable caption access
  async getTranscript(videoId, language = "en") {
    try {
      const url = `https://www.youtube.com/watch?v=${videoId}`;
      
      // Use ytdl-core to get video info with captions
      const info = await ytdl.getInfo(url);
      const videoDetails = info.videoDetails || {};
      
      // Get caption tracks from player response
      const captions = info.player_response?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
      
      if (!captions || captions.length === 0) {
        // No captions - return video info instead
        return this._createNoTranscriptResponse(videoId, videoDetails, "This video doesn't have captions/subtitles enabled by the creator.");
      }
      
      // Find the requested language track (prefer non-auto-generated)
      let track = captions.find(t => t.languageCode === language && !t.name?.simpleText?.includes('auto'));
      if (!track) {
        track = captions.find(t => t.languageCode === language);
      }
      if (!track) {
        track = captions[0]; // Fall back to first available
      }
      
      if (!track?.baseUrl) {
        return this._createNoTranscriptResponse(videoId, videoDetails, `No ${language} captions available`, 
          captions.map(t => ({ code: t.languageCode, name: t.name?.simpleText || t.languageCode })));
      }
      
      // Fetch caption content
      const captionResponse = await axios.get(track.baseUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });
      
      const xml = captionResponse.data;
      
      if (!xml || xml.length === 0) {
        // YouTube blocked caption fetch - return video info with explanation
        return this._createNoTranscriptResponse(videoId, videoDetails, 
          "YouTube is restricting caption access",
          captions.map(t => ({ code: t.languageCode, name: t.name?.simpleText || t.languageCode })));
      }
      
      // Parse XML captions
      const segments = [];
      const regex = /<text start="([\d.]+)" dur="([\d.]+)"[^>]*>([^<]*)<\/text>/g;
      let match;
      
      while ((match = regex.exec(xml)) !== null) {
        const start = parseFloat(match[1]);
        const text = this._decodeHtmlEntities(match[3]);
        
        if (text.trim()) {
          segments.push({
            start,
            duration: parseFloat(match[2]),
            text,
            timestamp: this._formatTimestamp(start),
          });
        }
      }
      
      if (segments.length === 0) {
        return this._createNoTranscriptResponse(videoId, videoDetails, "Could not parse transcript content");
      }
      
      // Create full text
      const fullText = segments.map(s => s.text).join(" ");
      
      // Extract sections
      const sections = this._extractSections(segments);
      
      return {
        success: true,
        videoId,
        videoTitle: videoDetails.title || "Unknown",
        videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
        channel: videoDetails.author?.name || videoDetails.ownerChannelName || "Unknown",
        duration: this._formatDuration(parseInt(videoDetails.lengthSeconds || 0)),
        language: track.languageCode,
        languageName: track.name?.simpleText || track.languageCode,
        totalSegments: segments.length,
        totalDuration: this._formatTimestamp(segments[segments.length - 1]?.start || 0),
        sections,
        fullText,
        transcript: segments,
      };
    } catch (error) {
      return {
        success: false,
        error: `Could not fetch transcript: ${error.message}`,
        videoId,
        suggestion: "This video may not have captions available, or there was a network error.",
      };
    }
  }
  
  // Create a helpful response when transcript isn't available
  _createNoTranscriptResponse(videoId, videoDetails, reason, availableLanguages = null) {
    const response = {
      success: false,
      error: reason,
      videoId,
      videoTitle: videoDetails.title || "Unknown",
      videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
      channel: videoDetails.author?.name || videoDetails.ownerChannelName || "Unknown",
      duration: this._formatDuration(parseInt(videoDetails.lengthSeconds || 0)),
      
      // Provide video description as alternative content
      description: videoDetails.description || videoDetails.shortDescription || "No description available",
      
      // Extract topics from title and description
      suggestedTopics: this._extractTopicsFromMetadata(videoDetails),
      
      // Helpful instructions
      workaround: "To view the transcript manually: 1) Open the video on YouTube, 2) Click the '...' menu below the video, 3) Select 'Show transcript'",
      
      suggestion: "While the full transcript isn't available programmatically, you can use the video description and suggested topics above to understand what the video covers.",
    };
    
    if (availableLanguages) {
      response.availableLanguages = availableLanguages;
    }
    
    return response;
  }
  
  // Extract potential topics from video metadata
  _extractTopicsFromMetadata(videoDetails) {
    const topics = [];
    const title = (videoDetails.title || "").toLowerCase();
    const description = (videoDetails.description || videoDetails.shortDescription || "").toLowerCase();
    const combined = title + " " + description;
    
    // Common tech/tutorial topics
    const techTerms = [
      "javascript", "python", "java", "react", "node", "vue", "angular",
      "typescript", "html", "css", "sql", "mongodb", "docker", "kubernetes",
      "aws", "azure", "git", "api", "rest", "graphql", "machine learning",
      "ai", "data science", "web development", "mobile app", "ios", "android",
      "tutorial", "course", "beginner", "advanced", "full course", "crash course"
    ];
    
    for (const term of techTerms) {
      if (combined.includes(term)) {
        topics.push(term.charAt(0).toUpperCase() + term.slice(1));
      }
    }
    
    // Add keywords from the video if available
    if (videoDetails.keywords && Array.isArray(videoDetails.keywords)) {
      topics.push(...videoDetails.keywords.slice(0, 10));
    }
    
    // Remove duplicates
    return [...new Set(topics)].slice(0, 15);
  }
  
  // Format duration from seconds
  _formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins}m ${secs}s`;
    } else if (mins > 0) {
      return `${mins}m ${secs}s`;
    }
    return `${secs}s`;
  }

  // Decode HTML entities in caption text
  _decodeHtmlEntities(text) {
    return text
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&apos;/g, "'")
      .replace(/\\n/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Extract topic sections from transcript
  _extractSections(transcript, chunkMinutes = 2) {
    const sections = [];
    let currentSection = { start: "0:00", text: "", topics: [] };
    let chunkStart = 0;
    const chunkSeconds = chunkMinutes * 60;

    for (const item of transcript) {
      if (item.start - chunkStart >= chunkSeconds) {
        // Save current section and start new one
        if (currentSection.text) {
          currentSection.summary = this._summarizeSection(currentSection.text);
          sections.push(currentSection);
        }
        chunkStart = item.start;
        currentSection = {
          start: item.timestamp,
          text: "",
          topics: [],
        };
      }
      currentSection.text += item.text + " ";
    }

    // Add last section
    if (currentSection.text) {
      currentSection.summary = this._summarizeSection(currentSection.text);
      sections.push(currentSection);
    }

    return sections;
  }

  // Simple summarization - extract key phrases
  _summarizeSection(text) {
    // Remove filler words and get key content
    const words = text.toLowerCase().split(/\s+/);
    const keyPhrases = [];
    
    // Look for key technical terms and concepts
    const techTerms = [
      "function", "class", "method", "api", "component", "state", "hook",
      "database", "server", "client", "request", "response", "authentication",
      "authorization", "security", "deploy", "build", "install", "configure",
      "create", "define", "implement", "import", "export", "async", "await",
      "promise", "callback", "event", "listener", "route", "controller",
      "model", "view", "service", "interface", "type", "object", "array",
      "loop", "condition", "variable", "constant", "parameter", "argument",
      "react", "node", "express", "mongodb", "javascript", "typescript",
      "html", "css", "json", "rest", "graphql", "docker", "kubernetes"
    ];

    for (const term of techTerms) {
      if (text.toLowerCase().includes(term)) {
        keyPhrases.push(term);
      }
    }

    return {
      length: text.split(/\s+/).length + " words",
      keyTerms: [...new Set(keyPhrases)].slice(0, 10),
      preview: text.substring(0, 200).trim() + "...",
    };
  }

  _formatTimestamp(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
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

  /**
   * Fetch comments for a video to help judge video quality
   * @param {string} videoId - YouTube video ID
   * @param {number} maxResults - Maximum comments to fetch (default 20)
   * @returns {Promise<Object>} Comments data with sentiment analysis hints
   */
  async getVideoComments(videoId, maxResults = 20) {
    try {
      const response = await axios.get(`${this.apiBase}/commentThreads`, {
        params: {
          part: "snippet",
          videoId: videoId,
          maxResults: Math.min(maxResults, 100),
          order: "relevance", // Get most relevant comments first
          textFormat: "plainText",
          key: this.apiKey,
        },
      });

      const comments = response.data.items || [];
      
      return {
        totalComments: response.data.pageInfo?.totalResults || comments.length,
        fetchedCount: comments.length,
        comments: comments.map(item => ({
          author: item.snippet.topLevelComment.snippet.authorDisplayName,
          text: item.snippet.topLevelComment.snippet.textDisplay,
          likes: item.snippet.topLevelComment.snippet.likeCount || 0,
          publishedAt: item.snippet.topLevelComment.snippet.publishedAt,
          replyCount: item.snippet.totalReplyCount || 0,
        })),
      };
    } catch (error) {
      // Comments might be disabled for some videos
      if (error.response?.status === 403) {
        return {
          totalComments: 0,
          fetchedCount: 0,
          comments: [],
          note: "Comments are disabled for this video",
        };
      }
      throw ErrorHandler.handle(error, "YouTubeService.getVideoComments");
    }
  }

  /**
   * Extract timestamps from video description
   * @param {string} videoId - YouTube video ID
   * @returns {Promise<Object>} Timestamps extracted from description
   */
  async getVideoTimestamps(videoId) {
    try {
      const response = await axios.get(`${this.apiBase}/videos`, {
        params: {
          part: "snippet",
          id: videoId,
          key: this.apiKey,
        },
      });

      const video = response.data.items?.[0];
      if (!video) {
        return { timestamps: [], note: "Video not found" };
      }

      const description = video.snippet.description || "";
      const timestamps = this._extractTimestamps(description);

      return {
        videoId: videoId,
        title: video.snippet.title,
        hasTimestamps: timestamps.length > 0,
        timestampCount: timestamps.length,
        timestamps: timestamps,
        note: timestamps.length === 0 
          ? "No timestamps found in video description" 
          : `Found ${timestamps.length} timestamps/chapters`,
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "YouTubeService.getVideoTimestamps");
    }
  }

  /**
   * Extract timestamps from text using regex patterns
   * Supports formats: 0:00, 00:00, 0:00:00, 00:00:00
   */
  _extractTimestamps(text) {
    const timestamps = [];
    const lines = text.split('\n');
    
    // Pattern matches timestamps like 0:00, 00:00, 1:23:45, etc.
    const timestampPattern = /^[\s]*(\d{1,2}:\d{2}(?::\d{2})?)\s*[-–—:)|\s]+\s*(.+)$/;
    const inlinePattern = /(\d{1,2}:\d{2}(?::\d{2})?)\s*[-–—:)|\s]+\s*([^\n\d]+)/g;

    // First try line-by-line extraction (most common format)
    for (const line of lines) {
      const match = line.match(timestampPattern);
      if (match) {
        timestamps.push({
          time: match[1].trim(),
          seconds: this._timestampToSeconds(match[1].trim()),
          label: match[2].trim(),
        });
      }
    }

    // If no line-by-line timestamps found, try inline extraction
    if (timestamps.length === 0) {
      let match;
      while ((match = inlinePattern.exec(text)) !== null) {
        timestamps.push({
          time: match[1].trim(),
          seconds: this._timestampToSeconds(match[1].trim()),
          label: match[2].trim().substring(0, 100), // Limit label length
        });
      }
    }

    // Sort by time and remove duplicates
    const uniqueTimestamps = timestamps
      .filter((t, i, arr) => arr.findIndex(x => x.seconds === t.seconds) === i)
      .sort((a, b) => a.seconds - b.seconds);

    return uniqueTimestamps;
  }

  /**
   * Convert timestamp string to seconds
   */
  _timestampToSeconds(timestamp) {
    const parts = timestamp.split(':').map(Number);
    if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    return parts[0] * 60 + parts[1];
  }

  /**
   * Get comprehensive video analysis including comments and timestamps
   * @param {string} videoId - YouTube video ID
   * @param {number} maxComments - Maximum comments to fetch
   * @returns {Promise<Object>} Full video analysis
   */
  async analyzeVideo(videoId, maxComments = 15) {
    try {
      // Fetch all data in parallel
      const [videoDetails, comments, timestamps] = await Promise.all([
        this.getVideoDetails([videoId]),
        this.getVideoComments(videoId, maxComments),
        this.getVideoTimestamps(videoId),
      ]);

      const video = videoDetails[0];
      if (!video) {
        return { error: true, message: "Video not found" };
      }

      // Analyze comment sentiment (basic keyword analysis)
      const sentimentAnalysis = this._analyzeCommentSentiment(comments.comments);

      return {
        videoId: videoId,
        title: video.snippet.title,
        channel: video.snippet.channelTitle,
        duration: video.contentDetails?.duration || "Unknown",
        views: parseInt(video.statistics?.viewCount || 0),
        likes: parseInt(video.statistics?.likeCount || 0),
        commentCount: parseInt(video.statistics?.commentCount || 0),
        publishedAt: video.snippet.publishedAt,
        
        // Quality indicators
        qualityIndicators: {
          likeRatio: this._calculateLikeRatio(video.statistics),
          engagementRate: this._calculateEngagement(video.statistics),
          hasTimestamps: timestamps.hasTimestamps,
          commentSentiment: sentimentAnalysis.overall,
        },

        // Timestamps/Chapters
        chapters: timestamps,

        // Comments for judging
        topComments: comments,
        sentimentAnalysis: sentimentAnalysis,

        // Recommendation
        recommendation: this._generateRecommendation(video, timestamps, sentimentAnalysis),
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "YouTubeService.analyzeVideo");
    }
  }

  /**
   * Basic sentiment analysis on comments
   */
  _analyzeCommentSentiment(comments) {
    if (!comments || comments.length === 0) {
      return { overall: "unknown", positive: 0, negative: 0, neutral: 0 };
    }

    const positiveWords = ['great', 'awesome', 'excellent', 'helpful', 'amazing', 'best', 'love', 'thank', 'perfect', 'clear', 'good', 'fantastic', 'wonderful', 'useful', 'learned'];
    const negativeWords = ['bad', 'terrible', 'waste', 'boring', 'confusing', 'wrong', 'worst', 'hate', 'useless', 'misleading', 'outdated', 'poor', 'awful'];

    let positive = 0, negative = 0, neutral = 0;

    for (const comment of comments) {
      const text = comment.text.toLowerCase();
      const hasPositive = positiveWords.some(word => text.includes(word));
      const hasNegative = negativeWords.some(word => text.includes(word));

      if (hasPositive && !hasNegative) positive++;
      else if (hasNegative && !hasPositive) negative++;
      else neutral++;
    }

    const total = comments.length;
    const positiveRatio = positive / total;
    const negativeRatio = negative / total;

    let overall = "mixed";
    if (positiveRatio > 0.6) overall = "positive";
    else if (negativeRatio > 0.4) overall = "negative";
    else if (positiveRatio > 0.4) overall = "mostly positive";

    return {
      overall,
      positive,
      negative,
      neutral,
      totalAnalyzed: total,
      positivePercentage: Math.round(positiveRatio * 100),
      negativePercentage: Math.round(negativeRatio * 100),
    };
  }

  _calculateLikeRatio(statistics) {
    const likes = parseInt(statistics?.likeCount || 0);
    const views = parseInt(statistics?.viewCount || 1);
    return Math.round((likes / views) * 10000) / 100; // Percentage with 2 decimals
  }

  _calculateEngagement(statistics) {
    const likes = parseInt(statistics?.likeCount || 0);
    const comments = parseInt(statistics?.commentCount || 0);
    const views = parseInt(statistics?.viewCount || 1);
    return Math.round(((likes + comments) / views) * 10000) / 100;
  }

  _generateRecommendation(video, timestamps, sentiment) {
    const views = parseInt(video.statistics?.viewCount || 0);
    const likes = parseInt(video.statistics?.likeCount || 0);
    const likeRatio = views > 0 ? (likes / views) * 100 : 0;

    let score = 0;
    const reasons = [];

    // View count factor
    if (views > 100000) { score += 2; reasons.push("High view count"); }
    else if (views > 10000) { score += 1; reasons.push("Good view count"); }

    // Like ratio factor
    if (likeRatio > 4) { score += 2; reasons.push("Excellent like ratio"); }
    else if (likeRatio > 2) { score += 1; reasons.push("Good like ratio"); }

    // Timestamps factor
    if (timestamps.hasTimestamps && timestamps.timestampCount > 3) {
      score += 2;
      reasons.push("Well-structured with chapters");
    } else if (timestamps.hasTimestamps) {
      score += 1;
      reasons.push("Has timestamps");
    }

    // Sentiment factor
    if (sentiment.overall === "positive") { score += 2; reasons.push("Positive comments"); }
    else if (sentiment.overall === "mostly positive") { score += 1; reasons.push("Mostly positive feedback"); }
    else if (sentiment.overall === "negative") { score -= 1; reasons.push("Negative feedback in comments"); }

    let recommendation;
    if (score >= 6) recommendation = "⭐ Highly Recommended";
    else if (score >= 4) recommendation = "✅ Recommended";
    else if (score >= 2) recommendation = "👍 Worth watching";
    else if (score >= 0) recommendation = "⚠️ Watch with caution";
    else recommendation = "❌ Not recommended";

    return {
      rating: recommendation,
      score: score,
      maxScore: 8,
      reasons: reasons,
    };
  }

  // ========================================
  // PLAYLIST SUPPORT
  // ========================================

  /**
   * Get all videos from a playlist
   * @param {string} playlistId - YouTube playlist ID
   * @param {number} maxResults - Maximum videos to fetch (default 50)
   */
  async getPlaylistVideos(playlistId, maxResults = 50) {
    try {
      const response = await axios.get(`${this.apiBase}/playlistItems`, {
        params: {
          part: "snippet,contentDetails",
          playlistId: playlistId,
          maxResults: Math.min(maxResults, 50),
          key: this.apiKey,
        },
      });

      const items = response.data.items || [];
      const videoIds = items.map(item => item.contentDetails.videoId);
      
      // Get detailed stats for all videos
      const videoDetails = videoIds.length > 0 
        ? await this.getVideoDetails(videoIds) 
        : [];

      return {
        playlistId: playlistId,
        totalVideos: response.data.pageInfo?.totalResults || items.length,
        fetchedCount: items.length,
        videos: items.map((item, index) => {
          const details = videoDetails.find(v => v.id === item.contentDetails.videoId);
          return {
            position: item.snippet.position + 1,
            videoId: item.contentDetails.videoId,
            title: item.snippet.title,
            description: item.snippet.description?.substring(0, 200) || "",
            thumbnail: item.snippet.thumbnails?.medium?.url || "",
            channelTitle: item.snippet.channelTitle,
            publishedAt: item.snippet.publishedAt,
            duration: details?.contentDetails?.duration || "Unknown",
            views: parseInt(details?.statistics?.viewCount || 0),
            likes: parseInt(details?.statistics?.likeCount || 0),
          };
        }),
      };
    } catch (error) {
      if (error.response?.status === 404) {
        return { error: true, message: "Playlist not found" };
      }
      throw ErrorHandler.handle(error, "YouTubeService.getPlaylistVideos");
    }
  }

  /**
   * Analyze an entire playlist for quality
   */
  async analyzePlaylist(playlistId) {
    try {
      // Get playlist metadata
      const playlistResponse = await axios.get(`${this.apiBase}/playlists`, {
        params: {
          part: "snippet,contentDetails",
          id: playlistId,
          key: this.apiKey,
        },
      });

      const playlist = playlistResponse.data.items?.[0];
      if (!playlist) {
        return { error: true, message: "Playlist not found" };
      }

      // Get videos
      const videosData = await this.getPlaylistVideos(playlistId, 50);
      if (videosData.error) return videosData;

      const videos = videosData.videos;
      
      // Calculate playlist statistics
      const totalViews = videos.reduce((sum, v) => sum + v.views, 0);
      const totalLikes = videos.reduce((sum, v) => sum + v.likes, 0);
      const avgViews = Math.round(totalViews / videos.length);
      const avgLikes = Math.round(totalLikes / videos.length);

      // Calculate total duration
      const totalSeconds = videos.reduce((sum, v) => {
        return sum + this._parseDuration(v.duration);
      }, 0);

      // Find best and worst videos
      const sortedByViews = [...videos].sort((a, b) => b.views - a.views);
      const bestVideo = sortedByViews[0];
      const worstVideo = sortedByViews[sortedByViews.length - 1];

      return {
        playlistId: playlistId,
        title: playlist.snippet.title,
        description: playlist.snippet.description?.substring(0, 300) || "",
        channelTitle: playlist.snippet.channelTitle,
        thumbnail: playlist.snippet.thumbnails?.medium?.url || "",
        publishedAt: playlist.snippet.publishedAt,
        
        statistics: {
          totalVideos: playlist.contentDetails.itemCount,
          fetchedVideos: videos.length,
          totalDuration: this._formatDuration(totalSeconds),
          totalDurationSeconds: totalSeconds,
          totalViews: totalViews,
          totalLikes: totalLikes,
          avgViewsPerVideo: avgViews,
          avgLikesPerVideo: avgLikes,
        },

        quality: {
          avgEngagement: avgViews > 10000 ? "High" : avgViews > 1000 ? "Medium" : "Low",
          consistency: this._calculateConsistency(videos),
          recommendation: this._generatePlaylistRecommendation(videos, totalSeconds),
        },

        highlights: {
          mostPopular: bestVideo ? {
            title: bestVideo.title,
            videoId: bestVideo.videoId,
            views: bestVideo.views,
          } : null,
          leastPopular: worstVideo ? {
            title: worstVideo.title,
            videoId: worstVideo.videoId,
            views: worstVideo.views,
          } : null,
        },

        videos: videos,
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "YouTubeService.analyzePlaylist");
    }
  }

  _parseDuration(isoDuration) {
    if (!isoDuration || isoDuration === "Unknown") return 0;
    const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;
    const hours = parseInt(match[1] || 0);
    const minutes = parseInt(match[2] || 0);
    const seconds = parseInt(match[3] || 0);
    return hours * 3600 + minutes * 60 + seconds;
  }

  _formatDuration(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }

  _calculateConsistency(videos) {
    if (videos.length < 2) return "N/A";
    const views = videos.map(v => v.views);
    const avg = views.reduce((a, b) => a + b, 0) / views.length;
    const variance = views.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / views.length;
    const stdDev = Math.sqrt(variance);
    const cv = (stdDev / avg) * 100; // Coefficient of variation
    
    if (cv < 50) return "Very Consistent";
    if (cv < 100) return "Consistent";
    if (cv < 150) return "Somewhat Inconsistent";
    return "Highly Variable";
  }

  _generatePlaylistRecommendation(videos, totalSeconds) {
    const avgViews = videos.reduce((sum, v) => sum + v.views, 0) / videos.length;
    const hours = totalSeconds / 3600;
    
    let score = 0;
    const reasons = [];

    if (avgViews > 50000) { score += 2; reasons.push("High average views"); }
    else if (avgViews > 10000) { score += 1; reasons.push("Good average views"); }

    if (videos.length >= 10) { score += 1; reasons.push("Comprehensive content"); }
    if (hours >= 5) { score += 1; reasons.push("Substantial learning material"); }

    if (score >= 3) return { rating: "⭐ Highly Recommended", reasons };
    if (score >= 2) return { rating: "✅ Recommended", reasons };
    if (score >= 1) return { rating: "👍 Worth exploring", reasons };
    return { rating: "⚠️ Review before committing", reasons };
  }

  // ========================================
  // VIDEO COMPARISON
  // ========================================

  /**
   * Compare multiple videos side by side
   * @param {string[]} videoIds - Array of video IDs to compare (2-5)
   */
  async compareVideos(videoIds) {
    if (!videoIds || videoIds.length < 2) {
      return { error: true, message: "Need at least 2 videos to compare" };
    }
    if (videoIds.length > 5) {
      return { error: true, message: "Maximum 5 videos can be compared" };
    }

    try {
      // Fetch all video details in parallel
      const analyses = await Promise.all(
        videoIds.map(id => this.analyzeVideo(id, 10))
      );

      // Filter out errors
      const validAnalyses = analyses.filter(a => !a.error);
      if (validAnalyses.length < 2) {
        return { error: true, message: "Could not fetch enough valid videos" };
      }

      // Create comparison
      const comparison = validAnalyses.map(video => ({
        videoId: video.videoId,
        title: video.title,
        channel: video.channel,
        duration: video.duration,
        views: video.views,
        likes: video.likes,
        likeRatio: video.qualityIndicators.likeRatio,
        engagement: video.qualityIndicators.engagementRate,
        hasTimestamps: video.qualityIndicators.hasTimestamps,
        sentiment: video.qualityIndicators.commentSentiment,
        recommendation: video.recommendation.rating,
        score: video.recommendation.score,
      }));

      // Sort by score to find winner
      const sorted = [...comparison].sort((a, b) => b.score - a.score);
      const winner = sorted[0];

      // Calculate relative metrics
      const maxViews = Math.max(...comparison.map(v => v.views));
      const maxLikes = Math.max(...comparison.map(v => v.likes));

      return {
        comparisonCount: comparison.length,
        videos: comparison.map(v => ({
          ...v,
          viewsPercentage: Math.round((v.views / maxViews) * 100),
          likesPercentage: Math.round((v.likes / maxLikes) * 100),
        })),
        
        winner: {
          videoId: winner.videoId,
          title: winner.title,
          reason: `Highest quality score (${winner.score}/8) with ${winner.recommendation}`,
        },

        ranking: sorted.map((v, i) => ({
          rank: i + 1,
          title: v.title,
          videoId: v.videoId,
          score: v.score,
        })),

        summary: {
          bestForViews: comparison.reduce((a, b) => a.views > b.views ? a : b).title,
          bestForEngagement: comparison.reduce((a, b) => a.engagement > b.engagement ? a : b).title,
          bestStructured: comparison.find(v => v.hasTimestamps)?.title || "None have timestamps",
          bestSentiment: comparison.reduce((a, b) => {
            const sentimentScore = { positive: 3, "mostly positive": 2, mixed: 1, negative: 0, unknown: 0 };
            return (sentimentScore[a.sentiment] || 0) > (sentimentScore[b.sentiment] || 0) ? a : b;
          }).title,
        },
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "YouTubeService.compareVideos");
    }
  }

  // ========================================
  // TRANSCRIPT/CAPTIONS
  // ========================================

  /**
   * Get video transcript/captions
   * Note: YouTube API doesn't directly provide transcripts, 
   * so we use ytdl-core to detect captions and provide video summary
   * @param {string} videoId - YouTube video ID
   * @param {string} language - Optional language code (default 'en')
   */
  async getVideoTranscript(videoId, language = "en") {
    // Delegate to the enhanced getTranscript method
    return await this.getTranscript(videoId, language);
  }

  // ========================================
  // CHANNEL ANALYSIS
  // ========================================

  /**
   * Deep analysis of a YouTube channel
   * @param {string} channelId - YouTube channel ID
   */
  async analyzeChannel(channelId) {
    try {
      // Get channel info
      const channelResponse = await axios.get(`${this.apiBase}/channels`, {
        params: {
          part: "snippet,statistics,contentDetails,brandingSettings",
          id: channelId,
          key: this.apiKey,
        },
      });

      const channel = channelResponse.data.items?.[0];
      if (!channel) {
        return { error: true, message: "Channel not found" };
      }

      // Get recent videos from uploads playlist
      const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads;
      let recentVideos = [];
      
      if (uploadsPlaylistId) {
        const videosData = await this.getPlaylistVideos(uploadsPlaylistId, 20);
        if (!videosData.error) {
          recentVideos = videosData.videos;
        }
      }

      // Calculate channel metrics
      const subscribers = parseInt(channel.statistics.subscriberCount || 0);
      const totalViews = parseInt(channel.statistics.viewCount || 0);
      const videoCount = parseInt(channel.statistics.videoCount || 0);
      const avgViewsPerVideo = videoCount > 0 ? Math.round(totalViews / videoCount) : 0;

      // Analyze upload frequency
      const uploadAnalysis = this._analyzeUploadFrequency(recentVideos);

      // Analyze content quality from recent videos
      const qualityMetrics = this._analyzeChannelQuality(recentVideos);

      return {
        channelId: channelId,
        title: channel.snippet.title,
        description: channel.snippet.description?.substring(0, 500) || "",
        customUrl: channel.snippet.customUrl || null,
        thumbnail: channel.snippet.thumbnails?.medium?.url || "",
        banner: channel.brandingSettings?.image?.bannerExternalUrl || null,
        country: channel.snippet.country || "Unknown",
        createdAt: channel.snippet.publishedAt,

        statistics: {
          subscribers: subscribers,
          subscribersFormatted: this._formatNumber(subscribers),
          totalViews: totalViews,
          totalViewsFormatted: this._formatNumber(totalViews),
          videoCount: videoCount,
          avgViewsPerVideo: avgViewsPerVideo,
          avgViewsFormatted: this._formatNumber(avgViewsPerVideo),
        },

        uploadPattern: uploadAnalysis,

        qualityMetrics: qualityMetrics,

        recentVideos: recentVideos.slice(0, 10).map(v => ({
          title: v.title,
          videoId: v.videoId,
          views: v.views,
          publishedAt: v.publishedAt,
        })),

        recommendation: this._generateChannelRecommendation(channel, recentVideos, qualityMetrics),

        verdict: {
          isActive: uploadAnalysis.isActive,
          isGrowing: avgViewsPerVideo > 1000,
          isReliable: qualityMetrics.consistency === "Consistent" || qualityMetrics.consistency === "Very Consistent",
          worthSubscribing: subscribers > 10000 && uploadAnalysis.isActive && qualityMetrics.avgEngagement > 1,
        },
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "YouTubeService.analyzeChannel");
    }
  }

  _analyzeUploadFrequency(videos) {
    if (videos.length < 2) {
      return { frequency: "Unknown", isActive: false };
    }

    const dates = videos.map(v => new Date(v.publishedAt)).sort((a, b) => b - a);
    const daysBetween = [];
    
    for (let i = 0; i < dates.length - 1; i++) {
      const diff = (dates[i] - dates[i + 1]) / (1000 * 60 * 60 * 24);
      daysBetween.push(diff);
    }

    const avgDays = daysBetween.reduce((a, b) => a + b, 0) / daysBetween.length;
    const daysSinceLastUpload = (new Date() - dates[0]) / (1000 * 60 * 60 * 24);

    let frequency;
    if (avgDays <= 1) frequency = "Daily";
    else if (avgDays <= 3) frequency = "Every few days";
    else if (avgDays <= 7) frequency = "Weekly";
    else if (avgDays <= 14) frequency = "Bi-weekly";
    else if (avgDays <= 30) frequency = "Monthly";
    else frequency = "Irregular";

    return {
      frequency: frequency,
      avgDaysBetweenUploads: Math.round(avgDays),
      daysSinceLastUpload: Math.round(daysSinceLastUpload),
      isActive: daysSinceLastUpload < 30,
      lastUpload: dates[0].toISOString().split('T')[0],
    };
  }

  _analyzeChannelQuality(videos) {
    if (videos.length === 0) {
      return { avgViews: 0, avgLikes: 0, avgEngagement: 0, consistency: "Unknown" };
    }

    const avgViews = Math.round(videos.reduce((sum, v) => sum + v.views, 0) / videos.length);
    const avgLikes = Math.round(videos.reduce((sum, v) => sum + v.likes, 0) / videos.length);
    const avgEngagement = avgViews > 0 ? Math.round((avgLikes / avgViews) * 1000) / 10 : 0;

    return {
      avgViews: avgViews,
      avgViewsFormatted: this._formatNumber(avgViews),
      avgLikes: avgLikes,
      avgEngagement: avgEngagement,
      consistency: this._calculateConsistency(videos),
    };
  }

  _generateChannelRecommendation(channel, videos, quality) {
    let score = 0;
    const reasons = [];

    const subs = parseInt(channel.statistics.subscriberCount || 0);
    if (subs > 1000000) { score += 2; reasons.push("Large established channel"); }
    else if (subs > 100000) { score += 1; reasons.push("Good subscriber base"); }

    if (quality.avgViews > 50000) { score += 2; reasons.push("High view counts"); }
    else if (quality.avgViews > 10000) { score += 1; reasons.push("Decent view counts"); }

    if (quality.avgEngagement > 3) { score += 1; reasons.push("High engagement"); }
    if (quality.consistency === "Very Consistent" || quality.consistency === "Consistent") {
      score += 1;
      reasons.push("Consistent quality");
    }

    let rating;
    if (score >= 5) rating = "⭐ Excellent Channel";
    else if (score >= 3) rating = "✅ Good Channel";
    else if (score >= 2) rating = "👍 Decent Channel";
    else rating = "⚠️ New or Small Channel";

    return { rating, score, maxScore: 6, reasons };
  }

  _formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  }

  // ========================================
  // RELATED VIDEOS
  // ========================================

  /**
   * Get related videos to a given video
   * @param {string} videoId - YouTube video ID
   * @param {number} maxResults - Maximum results (default 10)
   */
  async getRelatedVideos(videoId, maxResults = 10) {
    try {
      // First get the original video details for context
      const originalVideo = await this.getVideoDetails([videoId]);
      if (!originalVideo || originalVideo.length === 0) {
        return { error: true, message: "Original video not found" };
      }

      const original = originalVideo[0];
      
      // Search for related content using video title keywords
      const searchQuery = original.snippet.title
        .replace(/[^\w\s]/g, '') // Remove special characters
        .split(' ')
        .slice(0, 5) // Take first 5 words
        .join(' ');

      const searchResponse = await axios.get(`${this.apiBase}/search`, {
        params: {
          part: "snippet",
          q: searchQuery,
          type: "video",
          maxResults: maxResults + 5, // Get extra to filter out original
          order: "relevance",
          key: this.apiKey,
        },
      });

      let relatedIds = (searchResponse.data.items || [])
        .map(item => item.id.videoId)
        .filter(id => id !== videoId); // Remove original video

      relatedIds = relatedIds.slice(0, maxResults);

      // Get detailed info for related videos
      const relatedDetails = relatedIds.length > 0 
        ? await this.getVideoDetails(relatedIds)
        : [];

      return {
        originalVideo: {
          videoId: videoId,
          title: original.snippet.title,
          channel: original.snippet.channelTitle,
        },
        searchQuery: searchQuery,
        relatedCount: relatedDetails.length,
        relatedVideos: relatedDetails.map(video => ({
          videoId: video.id,
          title: video.snippet.title,
          channel: video.snippet.channelTitle,
          thumbnail: video.snippet.thumbnails?.medium?.url || "",
          duration: video.contentDetails?.duration || "Unknown",
          views: parseInt(video.statistics?.viewCount || 0),
          likes: parseInt(video.statistics?.likeCount || 0),
          publishedAt: video.snippet.publishedAt,
          relevanceHint: this._calculateRelevance(original, video),
        })),
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "YouTubeService.getRelatedVideos");
    }
  }

  _calculateRelevance(original, related) {
    const originalTitle = original.snippet.title.toLowerCase();
    const relatedTitle = related.snippet.title.toLowerCase();
    const originalChannel = original.snippet.channelTitle.toLowerCase();
    const relatedChannel = related.snippet.channelTitle.toLowerCase();

    if (originalChannel === relatedChannel) return "Same channel";
    
    // Count matching words
    const originalWords = new Set(originalTitle.split(/\s+/).filter(w => w.length > 3));
    const relatedWords = relatedTitle.split(/\s+/).filter(w => w.length > 3);
    const matches = relatedWords.filter(w => originalWords.has(w)).length;

    if (matches >= 3) return "Very relevant";
    if (matches >= 2) return "Relevant";
    if (matches >= 1) return "Somewhat relevant";
    return "Topic related";
  }
}
