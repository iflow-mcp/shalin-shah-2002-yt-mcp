/**
 * Controller: Learning Path Controller
 * Handles learning path generation requests
 */

import { LearningPathService } from "../services/learningPathService.js";
import { ErrorHandler } from "../utils/errorHandler.js";

export class LearningPathController {
  constructor() {
    this.service = new LearningPathService();
  }

  async generatePath(args) {
    const { goal, level = "beginner" } = args;

    // Validation
    if (!goal || typeof goal !== "string" || goal.trim() === "") {
      return ErrorHandler.createValidationError(
        "Goal is required and must be a non-empty string",
        "goal"
      );
    }

    if (!["beginner", "intermediate", "advanced"].includes(level.toLowerCase())) {
      return ErrorHandler.createValidationError(
        "Level must be one of: beginner, intermediate, advanced",
        "level"
      );
    }

    // Generate learning path
    const result = await this.service.generate(goal, level);
    return result;
  }

  getAvailablePaths() {
    return this.service.getAvailablePaths();
  }

  getPathInfo(goal) {
    if (!goal || typeof goal !== "string") {
      return ErrorHandler.createValidationError(
        "Goal is required and must be a string",
        "goal"
      );
    }

    return this.service.getPathInfo(goal);
  }
}
