/**
 * Controller: Smart Learning Controller
 * Handles smart learning system requests
 */

import { SmartLearningService } from "../services/smartLearningService.js";
import { ErrorHandler } from "../utils/errorHandler.js";

export class SmartLearningController {
  constructor() {
    this.service = new SmartLearningService();
  }

  // ========================================
  // 1. QUALITY-FILTERED VIDEO SEARCH
  // ========================================

  async searchQualityVideos(args) {
    const { query, maxResults = 5, minPositiveRatio = 80 } = args;

    if (!query || typeof query !== "string" || query.trim() === "") {
      return ErrorHandler.createValidationError(
        "Query is required and must be a non-empty string",
        "query"
      );
    }

    try {
      const results = await this.service.searchQualityVideos(
        query,
        maxResults,
        minPositiveRatio / 100
      );
      return results;
    } catch (error) {
      return ErrorHandler.handle(error, "SmartLearningController.searchQualityVideos");
    }
  }

  // ========================================
  // 2. SMART ROADMAP GENERATOR
  // ========================================

  async generateSmartRoadmap(args) {
    const { topic, level = "beginner" } = args;

    if (!topic || typeof topic !== "string" || topic.trim() === "") {
      return ErrorHandler.createValidationError(
        "Topic is required and must be a non-empty string",
        "topic"
      );
    }

    const validLevels = ["beginner", "intermediate", "advanced"];
    if (!validLevels.includes(level)) {
      return ErrorHandler.createValidationError(
        `Level must be one of: ${validLevels.join(", ")}`,
        "level"
      );
    }

    try {
      const roadmap = await this.service.generateSmartRoadmap(topic, level);
      return roadmap;
    } catch (error) {
      return ErrorHandler.handle(error, "SmartLearningController.generateSmartRoadmap");
    }
  }

  // ========================================
  // 3. CURATED LEARNING PATH
  // ========================================

  async createCuratedPath(args) {
    const { topic, level = "beginner", videosPerLesson = 2 } = args;

    if (!topic || typeof topic !== "string" || topic.trim() === "") {
      return ErrorHandler.createValidationError(
        "Topic is required and must be a non-empty string",
        "topic"
      );
    }

    try {
      const path = await this.service.createCuratedPath(topic, level, videosPerLesson);
      return path;
    } catch (error) {
      return ErrorHandler.handle(error, "SmartLearningController.createCuratedPath");
    }
  }

  // ========================================
  // 4. VIDEO TRUST SCORE
  // ========================================

  async getVideoTrustScore(args) {
    const { videoId } = args;

    if (!videoId || typeof videoId !== "string") {
      return ErrorHandler.createValidationError(
        "videoId is required and must be a string",
        "videoId"
      );
    }

    try {
      const trustScore = await this.service.getVideoTrustScore(videoId);
      return trustScore;
    } catch (error) {
      return ErrorHandler.handle(error, "SmartLearningController.getVideoTrustScore");
    }
  }

  // ========================================
  // 5. TOPIC DEPENDENCY MAPPER
  // ========================================

  async getTopicDependencies(args) {
    const { topic } = args;

    if (!topic || typeof topic !== "string" || topic.trim() === "") {
      return ErrorHandler.createValidationError(
        "Topic is required and must be a non-empty string",
        "topic"
      );
    }

    try {
      const dependencies = await this.service.getTopicDependencies(topic);
      return dependencies;
    } catch (error) {
      return ErrorHandler.handle(error, "SmartLearningController.getTopicDependencies");
    }
  }

  // ========================================
  // 6. SKILL LEVEL ASSESSOR
  // ========================================

  async assessSkillLevel(args) {
    const { targetTopic, knownSkills = [] } = args;

    if (!targetTopic || typeof targetTopic !== "string" || targetTopic.trim() === "") {
      return ErrorHandler.createValidationError(
        "targetTopic is required and must be a non-empty string",
        "targetTopic"
      );
    }

    if (!Array.isArray(knownSkills)) {
      return ErrorHandler.createValidationError(
        "knownSkills must be an array of strings",
        "knownSkills"
      );
    }

    try {
      const assessment = await this.service.assessSkillLevel(targetTopic, knownSkills);
      return assessment;
    } catch (error) {
      return ErrorHandler.handle(error, "SmartLearningController.assessSkillLevel");
    }
  }

  // ========================================
  // 7. PROJECT-BASED LEARNING
  // ========================================

  async getProjectVideos(args) {
    const { topic, difficulty = "medium", maxResults = 5 } = args;

    if (!topic || typeof topic !== "string" || topic.trim() === "") {
      return ErrorHandler.createValidationError(
        "Topic is required and must be a non-empty string",
        "topic"
      );
    }

    const validDifficulties = ["easy", "medium", "hard"];
    if (!validDifficulties.includes(difficulty)) {
      return ErrorHandler.createValidationError(
        `Difficulty must be one of: ${validDifficulties.join(", ")}`,
        "difficulty"
      );
    }

    try {
      const projects = await this.service.getProjectVideos(topic, difficulty, maxResults);
      return projects;
    } catch (error) {
      return ErrorHandler.handle(error, "SmartLearningController.getProjectVideos");
    }
  }

  // ========================================
  // 8. INTERVIEW PREP PATH
  // ========================================

  async generateInterviewPrep(args) {
    const { topic, level = "junior" } = args;

    if (!topic || typeof topic !== "string" || topic.trim() === "") {
      return ErrorHandler.createValidationError(
        "Topic is required and must be a non-empty string",
        "topic"
      );
    }

    const validLevels = ["junior", "mid", "senior"];
    if (!validLevels.includes(level)) {
      return ErrorHandler.createValidationError(
        `Level must be one of: ${validLevels.join(", ")}`,
        "level"
      );
    }

    try {
      const prep = await this.service.generateInterviewPrep(topic, level);
      return prep;
    } catch (error) {
      return ErrorHandler.handle(error, "SmartLearningController.generateInterviewPrep");
    }
  }

  // ========================================
  // 9. WEEKLY STUDY PLAN
  // ========================================

  async generateStudyPlan(args) {
    const { topic, hoursPerWeek = 10, weeks = 4 } = args;

    if (!topic || typeof topic !== "string" || topic.trim() === "") {
      return ErrorHandler.createValidationError(
        "Topic is required and must be a non-empty string",
        "topic"
      );
    }

    if (typeof hoursPerWeek !== "number" || hoursPerWeek < 1 || hoursPerWeek > 40) {
      return ErrorHandler.createValidationError(
        "hoursPerWeek must be a number between 1 and 40",
        "hoursPerWeek"
      );
    }

    if (typeof weeks !== "number" || weeks < 1 || weeks > 52) {
      return ErrorHandler.createValidationError(
        "weeks must be a number between 1 and 52",
        "weeks"
      );
    }

    try {
      const plan = await this.service.generateStudyPlan(topic, hoursPerWeek, weeks);
      return plan;
    } catch (error) {
      return ErrorHandler.handle(error, "SmartLearningController.generateStudyPlan");
    }
  }

  // ========================================
  // 10. PROGRESS TRACKER
  // ========================================

  trackProgress(args) {
    const { topicId, itemId, itemType = "video" } = args;

    if (!topicId || typeof topicId !== "string") {
      return ErrorHandler.createValidationError(
        "topicId is required and must be a string",
        "topicId"
      );
    }

    if (!itemId || typeof itemId !== "string") {
      return ErrorHandler.createValidationError(
        "itemId is required and must be a string",
        "itemId"
      );
    }

    try {
      const result = this.service.trackProgress(topicId, itemId, itemType);
      return result;
    } catch (error) {
      return ErrorHandler.handle(error, "SmartLearningController.trackProgress");
    }
  }

  getProgress(args) {
    const { topicId, totalItems = 0 } = args;

    if (!topicId || typeof topicId !== "string") {
      return ErrorHandler.createValidationError(
        "topicId is required and must be a string",
        "topicId"
      );
    }

    try {
      const progress = this.service.getProgress(topicId, totalItems);
      return progress;
    } catch (error) {
      return ErrorHandler.handle(error, "SmartLearningController.getProgress");
    }
  }

  clearProgress(args) {
    const { topicId } = args;

    if (!topicId || typeof topicId !== "string") {
      return ErrorHandler.createValidationError(
        "topicId is required and must be a string",
        "topicId"
      );
    }

    try {
      const result = this.service.clearProgress(topicId);
      return result;
    } catch (error) {
      return ErrorHandler.handle(error, "SmartLearningController.clearProgress");
    }
  }
}
