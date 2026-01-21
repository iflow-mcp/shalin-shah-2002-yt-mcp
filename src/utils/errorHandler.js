/**
 * Utility: Error Handler
 * Centralized error handling
 */

export class ErrorHandler {
  static handle(error, context = "") {
    const errorResponse = {
      error: true,
      message: error.message || "An unknown error occurred",
      context: context,
      timestamp: new Date().toISOString(),
    };

    if (error.response) {
      // API error
      errorResponse.statusCode = error.response.status;
      errorResponse.apiError = error.response.data;
    }

    console.error(`[ERROR] ${context}:`, error.message);
    return errorResponse;
  }

  static createValidationError(message, field = null) {
    return {
      error: true,
      type: "ValidationError",
      message: message,
      field: field,
      timestamp: new Date().toISOString(),
    };
  }

  static createNotFoundError(resource) {
    return {
      error: true,
      type: "NotFoundError",
      message: `${resource} not found`,
      timestamp: new Date().toISOString(),
    };
  }
}
