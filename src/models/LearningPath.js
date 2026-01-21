/**
 * Model: Learning Path
 * Represents a structured learning curriculum
 */

export class LearningPath {
  constructor(goal, level, duration) {
    this.goal = goal;
    this.level = level;
    this.duration = duration;
    this.path = [];
    this.createdAt = new Date().toISOString();
  }

  addWeek(weekData) {
    this.path.push(weekData);
  }

  toJSON() {
    return {
      goal: this.goal,
      level: this.level,
      duration: this.duration,
      totalWeeks: this.path.length,
      totalVideos: this.path.reduce((sum, week) => sum + week.videos.length, 0),
      path: this.path,
      createdAt: this.createdAt,
    };
  }
}

export class WeekModule {
  constructor(week, title, topics) {
    this.week = week;
    this.title = title;
    this.topics = topics;
    this.videos = [];
  }

  addVideo(video) {
    this.videos.push(video);
  }

  addVideos(videos) {
    this.videos.push(...videos);
  }

  toJSON() {
    return {
      week: this.week,
      title: this.title,
      topics: this.topics,
      videoCount: this.videos.length,
      videos: this.videos,
    };
  }
}
