/**
 * Service: Learning Path Service
 * Business logic for generating learning paths
 */

import { TopicTree } from "../models/TopicTree.js";
import { LearningPath, WeekModule } from "../models/LearningPath.js";
import { YouTubeService } from "./youtubeService.js";
import { VideoFormatter } from "../utils/videoFormatter.js";
import { ErrorHandler } from "../utils/errorHandler.js";
import { config } from "../config/config.js";

export class LearningPathService {
  constructor() {
    this.youtubeService = new YouTubeService();
  }

  async generate(goal, level = config.learning.defaultLevel) {
    try {
      const topicTree = TopicTree.getTree(goal, level);

      if (!topicTree) {
        return {
          error: true,
          message: `No learning path found for "${goal}" at ${level} level`,
          availablePaths: TopicTree.getAvailablePaths(),
          availableLevels: config.learning.availableLevels,
        };
      }

      const learningPath = new LearningPath(
        goal,
        level,
        `${topicTree.length} weeks`
      );

      // Process each week
      for (const weekData of topicTree) {
        const weekModule = new WeekModule(
          weekData.week,
          weekData.title,
          weekData.topics
        );

        const weekVideos = await this._getVideosForWeek(weekData.topics);
        weekModule.addVideos(weekVideos);
        learningPath.addWeek(weekModule.toJSON());
      }

      return learningPath.toJSON();
    } catch (error) {
      return ErrorHandler.handle(error, "LearningPathService.generate");
    }
  }

  async _getVideosForWeek(topics) {
    const allVideos = [];

    for (const topic of topics) {
      try {
        const videoDetails = await this.youtubeService.searchWithDetails(topic, 3);
        
        const formattedVideos = videoDetails.map(video => 
          VideoFormatter.format(video)
        );

        allVideos.push(...formattedVideos);
      } catch (error) {
        console.error(`Error fetching videos for topic "${topic}":`, error.message);
      }
    }

    // Process videos: filter, deduplicate, sort, and limit
    let processedVideos = VideoFormatter.filterByQuality(
      allVideos,
      config.youtube.minViews
    );
    
    processedVideos = VideoFormatter.removeDuplicates(processedVideos);
    processedVideos = VideoFormatter.sortByRelevance(processedVideos);
    processedVideos = VideoFormatter.limitResults(
      processedVideos,
      config.learning.videosPerTopic * topics.length
    );

    return processedVideos;
  }

  getAvailablePaths() {
    return {
      paths: TopicTree.getAvailablePaths(),
      levels: config.learning.availableLevels,
    };
  }

  getPathInfo(goal) {
    const levels = TopicTree.getAvailableLevels(goal);
    
    if (levels.length === 0) {
      return ErrorHandler.createNotFoundError(`Learning path for "${goal}"`);
    }

    return {
      goal: goal,
      availableLevels: levels,
    };
  }
}
