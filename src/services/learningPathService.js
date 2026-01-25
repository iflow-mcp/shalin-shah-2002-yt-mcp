/**
 * Service: Learning Path Service
 * Business logic for generating learning paths - NOW FULLY DYNAMIC!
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

  /**
   * Generate a learning path for ANY topic dynamically
   */
  async generate(goal, level = config.learning.defaultLevel) {
    try {
      // Generate dynamic curriculum structure based on topic
      const curriculum = await this._generateDynamicCurriculum(goal, level);
      
      const learningPath = new LearningPath(
        goal,
        level,
        `${curriculum.length} weeks`
      );

      // Process each week
      for (const weekData of curriculum) {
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

  /**
   * Generate dynamic curriculum structure for any topic
   */
  async _generateDynamicCurriculum(topic, level) {
    const normalizedTopic = topic.trim();
    const normalizedLevel = level.toLowerCase();
    
    // Define week count based on level
    const weekCounts = {
      beginner: 6,
      intermediate: 6,
      advanced: 8
    };
    const numWeeks = weekCounts[normalizedLevel] || 6;

    // Generate curriculum phases based on level
    const curriculum = [];
    
    if (normalizedLevel === "beginner") {
      curriculum.push(
        { week: 1, title: `${normalizedTopic} Introduction`, topics: [`${normalizedTopic} basics`, `${normalizedTopic} tutorial for beginners`, `what is ${normalizedTopic}`] },
        { week: 2, title: `${normalizedTopic} Fundamentals`, topics: [`${normalizedTopic} fundamentals`, `${normalizedTopic} core concepts`, `${normalizedTopic} getting started`] },
        { week: 3, title: `${normalizedTopic} Core Concepts`, topics: [`${normalizedTopic} key concepts`, `${normalizedTopic} essentials`, `${normalizedTopic} basics explained`] },
        { week: 4, title: `${normalizedTopic} Hands-On Practice`, topics: [`${normalizedTopic} practical tutorial`, `${normalizedTopic} hands on`, `${normalizedTopic} exercises`] },
        { week: 5, title: `${normalizedTopic} First Project`, topics: [`${normalizedTopic} beginner project`, `${normalizedTopic} simple project`, `build with ${normalizedTopic}`] },
        { week: 6, title: `${normalizedTopic} Best Practices`, topics: [`${normalizedTopic} best practices`, `${normalizedTopic} tips for beginners`, `${normalizedTopic} common mistakes`] }
      );
    } else if (normalizedLevel === "intermediate") {
      curriculum.push(
        { week: 1, title: `Advanced ${normalizedTopic} Concepts`, topics: [`${normalizedTopic} advanced tutorial`, `${normalizedTopic} intermediate`, `${normalizedTopic} deep dive`] },
        { week: 2, title: `${normalizedTopic} Patterns & Architecture`, topics: [`${normalizedTopic} patterns`, `${normalizedTopic} architecture`, `${normalizedTopic} design patterns`] },
        { week: 3, title: `${normalizedTopic} Performance`, topics: [`${normalizedTopic} performance`, `${normalizedTopic} optimization`, `${normalizedTopic} performance tips`] },
        { week: 4, title: `${normalizedTopic} Real-World Project`, topics: [`${normalizedTopic} real world project`, `${normalizedTopic} full project`, `${normalizedTopic} build tutorial`] },
        { week: 5, title: `${normalizedTopic} Testing & Debugging`, topics: [`${normalizedTopic} testing`, `${normalizedTopic} debugging`, `${normalizedTopic} unit tests`] },
        { week: 6, title: `${normalizedTopic} Production Ready`, topics: [`${normalizedTopic} production`, `${normalizedTopic} deployment`, `${normalizedTopic} best practices advanced`] }
      );
    } else {
      // Advanced level
      curriculum.push(
        { week: 1, title: `${normalizedTopic} Expert Concepts`, topics: [`${normalizedTopic} advanced concepts`, `${normalizedTopic} expert tutorial`, `${normalizedTopic} mastery`] },
        { week: 2, title: `${normalizedTopic} Architecture Deep Dive`, topics: [`${normalizedTopic} architecture patterns`, `${normalizedTopic} system design`, `${normalizedTopic} scalable`] },
        { week: 3, title: `${normalizedTopic} Advanced Patterns`, topics: [`${normalizedTopic} advanced patterns`, `${normalizedTopic} design principles`, `${normalizedTopic} clean code`] },
        { week: 4, title: `${normalizedTopic} Performance Optimization`, topics: [`${normalizedTopic} performance optimization`, `${normalizedTopic} profiling`, `${normalizedTopic} memory optimization`] },
        { week: 5, title: `${normalizedTopic} Security`, topics: [`${normalizedTopic} security`, `${normalizedTopic} security best practices`, `${normalizedTopic} secure coding`] },
        { week: 6, title: `${normalizedTopic} Enterprise Patterns`, topics: [`${normalizedTopic} enterprise`, `${normalizedTopic} at scale`, `${normalizedTopic} large scale`] },
        { week: 7, title: `${normalizedTopic} Advanced Project`, topics: [`${normalizedTopic} complex project`, `${normalizedTopic} professional project`, `${normalizedTopic} portfolio project`] },
        { week: 8, title: `${normalizedTopic} Expert Tips & Career`, topics: [`${normalizedTopic} expert tips`, `${normalizedTopic} career`, `${normalizedTopic} interview preparation`] }
      );
    }

    return curriculum;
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
      message: "🎉 Learning paths are now FULLY DYNAMIC! You can learn ANY topic.",
      howToUse: "Just provide any topic like 'React', 'Python', 'Machine Learning', 'Kubernetes', etc.",
      suggestedCategories: TopicTree.getAvailablePaths(),
      popularTechnologies: TopicTree.getAllPopularTechnologies().slice(0, 20),
      levels: config.learning.availableLevels,
      examples: [
        "generate_learning_path with goal='React' level='beginner'",
        "generate_learning_path with goal='Docker' level='intermediate'",
        "generate_learning_path with goal='System Design' level='advanced'"
      ]
    };
  }

  getPathInfo(goal) {
    const suggestions = TopicTree.getSuggestions(goal);
    
    return {
      goal: goal,
      availableLevels: ["beginner", "intermediate", "advanced"],
      isKnownTopic: TopicTree.isKnownTopic(goal),
      relatedSuggestions: suggestions.length > 0 ? suggestions : [],
      note: "All topics support all levels - paths are generated dynamically!"
    };
  }
}
