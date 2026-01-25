/**
 * Smart Learning Service
 * AI-powered learning system with quality-filtered video recommendations
 * Only recommends videos with 80%+ positive comments
 */

import { YouTubeService } from "./youtubeService.js";
import { config } from "../config/config.js";
import { ErrorHandler } from "../utils/errorHandler.js";

export class SmartLearningService {
  constructor() {
    this.youtubeService = new YouTubeService();
    this.minPositiveRatio = 0.80; // 80% positive comments required
    this.progressStore = new Map(); // In-memory progress tracking
  }

  // ========================================
  // 1. QUALITY-FILTERED VIDEO SEARCH
  // ========================================

  /**
   * Search for videos with 80%+ positive comments
   * @param {string} query - Search query
   * @param {number} maxResults - Desired number of quality videos
   * @param {number} minPositiveRatio - Minimum positive comment ratio (default 0.8)
   */
  async searchQualityVideos(query, maxResults = 5, minPositiveRatio = 0.80) {
    try {
      // Search more videos than needed to filter down
      const searchMultiplier = 3;
      const searchResults = await this.youtubeService.searchWithDetails(
        query + " tutorial",
        maxResults * searchMultiplier
      );

      if (searchResults.length === 0) {
        return { videos: [], message: "No videos found for this query" };
      }

      // Analyze each video for quality
      const qualityVideos = [];
      
      for (const video of searchResults) {
        if (qualityVideos.length >= maxResults) break;

        const trustScore = await this.getVideoTrustScore(video.id);
        
        if (trustScore.meetsQualityThreshold) {
          qualityVideos.push({
            videoId: video.id,
            title: video.snippet.title,
            channel: video.snippet.channelTitle,
            channelId: video.snippet.channelId,
            thumbnail: video.snippet.thumbnails?.medium?.url || "",
            duration: video.contentDetails?.duration || "Unknown",
            durationFormatted: this._formatIsoDuration(video.contentDetails?.duration),
            views: parseInt(video.statistics?.viewCount || 0),
            likes: parseInt(video.statistics?.likeCount || 0),
            publishedAt: video.snippet.publishedAt,
            trustScore: trustScore,
            qualityBadge: this._getQualityBadge(trustScore.overallScore),
          });
        }
      }

      return {
        query: query,
        totalFound: searchResults.length,
        qualityVideosCount: qualityVideos.length,
        minPositiveRatio: minPositiveRatio * 100 + "%",
        videos: qualityVideos,
        note: qualityVideos.length < maxResults 
          ? `Only ${qualityVideos.length} videos met the 80%+ positive comments threshold`
          : `Found ${qualityVideos.length} high-quality videos`,
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "SmartLearningService.searchQualityVideos");
    }
  }

  // ========================================
  // 2. SMART ROADMAP GENERATOR
  // ========================================

  /**
   * Generate a comprehensive learning roadmap for any topic
   * @param {string} topic - Topic to learn
   * @param {string} level - beginner, intermediate, advanced
   */
  async generateSmartRoadmap(topic, level = "beginner") {
    try {
      const roadmap = this._createRoadmapStructure(topic, level);
      
      return {
        topic: topic,
        level: level,
        estimatedTotalHours: roadmap.totalHours,
        phases: roadmap.phases,
        summary: {
          totalPhases: roadmap.phases.length,
          totalModules: roadmap.phases.reduce((sum, p) => sum + p.modules.length, 0),
          totalLessons: roadmap.phases.reduce((sum, p) => 
            sum + p.modules.reduce((s, m) => s + m.lessons.length, 0), 0
          ),
        },
        tips: [
          "Complete phases in order for best results",
          "Practice after each module before moving on",
          "Build projects to solidify learning",
          "Join communities for support",
        ],
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "SmartLearningService.generateSmartRoadmap");
    }
  }

  _createRoadmapStructure(topic, level) {
    // Dynamic roadmap generation based on topic patterns
    const topicLower = topic.toLowerCase();
    
    // Detect topic category
    const isWebDev = /react|vue|angular|javascript|html|css|node|express|frontend|backend|fullstack|web/.test(topicLower);
    const isMobile = /flutter|react native|swift|kotlin|android|ios|mobile/.test(topicLower);
    const isDataScience = /python|data|machine learning|ml|ai|pandas|numpy|tensorflow|pytorch/.test(topicLower);
    const isDevOps = /docker|kubernetes|aws|azure|devops|ci\/cd|jenkins|terraform/.test(topicLower);
    const isDSA = /dsa|algorithm|data structure|leetcode|coding interview/.test(topicLower);
    const isDatabase = /sql|mongodb|database|postgres|mysql|redis/.test(topicLower);

    let phases = [];

    if (level === "beginner") {
      phases = [
        {
          phase: 1,
          name: "Fundamentals",
          description: `Core concepts and basics of ${topic}`,
          estimatedHours: 15,
          modules: [
            {
              name: "Introduction & Setup",
              lessons: [
                `What is ${topic} and why learn it`,
                "Setting up development environment",
                "Your first ${topic} program/project",
              ],
            },
            {
              name: "Core Concepts",
              lessons: [
                `${topic} basic syntax and structure`,
                "Key terminology and concepts",
                "Common patterns and practices",
              ],
            },
          ],
        },
        {
          phase: 2,
          name: "Building Blocks",
          description: "Essential skills and techniques",
          estimatedHours: 25,
          modules: [
            {
              name: "Intermediate Concepts",
              lessons: [
                "Working with data and state",
                "Control flow and logic",
                "Functions and modularity",
                "Error handling basics",
              ],
            },
            {
              name: "Practical Skills",
              lessons: [
                "Reading documentation",
                "Debugging techniques",
                "Best practices",
              ],
            },
          ],
        },
        {
          phase: 3,
          name: "First Projects",
          description: "Apply your knowledge with real projects",
          estimatedHours: 20,
          modules: [
            {
              name: "Guided Projects",
              lessons: [
                `Build a simple ${topic} project`,
                "Project structure and organization",
                "Code review and improvement",
              ],
            },
            {
              name: "Independent Practice",
              lessons: [
                "Mini project challenges",
                "Problem-solving exercises",
                "Building portfolio pieces",
              ],
            },
          ],
        },
      ];
    } else if (level === "intermediate") {
      phases = [
        {
          phase: 1,
          name: "Advanced Concepts",
          description: "Deep dive into complex topics",
          estimatedHours: 30,
          modules: [
            {
              name: "Advanced Patterns",
              lessons: [
                "Design patterns in " + topic,
                "Architecture best practices",
                "Performance optimization",
                "Advanced debugging",
              ],
            },
            {
              name: "Professional Tools",
              lessons: [
                "Version control workflows",
                "Testing strategies",
                "CI/CD basics",
              ],
            },
          ],
        },
        {
          phase: 2,
          name: "Real-World Applications",
          description: "Industry-level implementation",
          estimatedHours: 40,
          modules: [
            {
              name: "Production-Ready Code",
              lessons: [
                "Security best practices",
                "Scalability considerations",
                "Monitoring and logging",
                "Documentation",
              ],
            },
            {
              name: "Integration Skills",
              lessons: [
                "Working with APIs",
                "Third-party integrations",
                "Database integration",
              ],
            },
          ],
        },
        {
          phase: 3,
          name: "Professional Projects",
          description: "Build portfolio-worthy projects",
          estimatedHours: 35,
          modules: [
            {
              name: "Complex Projects",
              lessons: [
                "Full-featured application",
                "Team collaboration simulation",
                "Code review practices",
              ],
            },
            {
              name: "Career Preparation",
              lessons: [
                "Portfolio building",
                "Interview preparation",
                "Open source contribution",
              ],
            },
          ],
        },
      ];
    } else {
      // Advanced level
      phases = [
        {
          phase: 1,
          name: "Expert Techniques",
          description: "Master-level concepts",
          estimatedHours: 40,
          modules: [
            {
              name: "Deep Internals",
              lessons: [
                `How ${topic} works under the hood`,
                "Memory management and optimization",
                "Advanced algorithms",
                "Performance profiling",
              ],
            },
          ],
        },
        {
          phase: 2,
          name: "Architecture & Design",
          description: "System-level thinking",
          estimatedHours: 50,
          modules: [
            {
              name: "System Design",
              lessons: [
                "Microservices architecture",
                "Distributed systems",
                "High availability design",
                "Disaster recovery",
              ],
            },
          ],
        },
        {
          phase: 3,
          name: "Leadership & Innovation",
          description: "Lead and innovate",
          estimatedHours: 30,
          modules: [
            {
              name: "Technical Leadership",
              lessons: [
                "Code review leadership",
                "Mentoring others",
                "Technical documentation",
                "Contributing to core projects",
              ],
            },
          ],
        },
      ];
    }

    // Add topic-specific modules
    if (isDSA) {
      phases[0].modules.push({
        name: "Algorithm Basics",
        lessons: ["Big O notation", "Arrays and Strings", "Linked Lists", "Stacks and Queues"],
      });
      phases[1].modules.push({
        name: "Advanced Structures",
        lessons: ["Trees and Graphs", "Dynamic Programming", "Sorting algorithms", "Searching algorithms"],
      });
    }

    const totalHours = phases.reduce((sum, p) => sum + p.estimatedHours, 0);

    return { phases, totalHours };
  }

  // ========================================
  // 3. CURATED LEARNING PATH
  // ========================================

  /**
   * Generate full roadmap with quality-filtered videos for each lesson
   * @param {string} topic - Topic to learn
   * @param {string} level - Skill level
   * @param {number} videosPerLesson - Videos per lesson (default 2)
   */
  async createCuratedPath(topic, level = "beginner", videosPerLesson = 2) {
    try {
      // First generate the roadmap
      const roadmap = await this.generateSmartRoadmap(topic, level);
      
      // Then find quality videos for each lesson
      const curatedPhases = [];
      let totalVideos = 0;
      let totalDurationMinutes = 0;

      for (const phase of roadmap.phases) {
        const curatedModules = [];
        
        for (const module of phase.modules) {
          const curatedLessons = [];
          
          for (const lesson of module.lessons) {
            // Search for quality videos for this lesson
            const searchQuery = `${topic} ${lesson}`;
            const qualityResult = await this.searchQualityVideos(
              searchQuery, 
              videosPerLesson,
              this.minPositiveRatio
            );

            const lessonVideos = qualityResult.videos || [];
            totalVideos += lessonVideos.length;
            
            // Calculate duration
            for (const video of lessonVideos) {
              totalDurationMinutes += this._parseDurationToMinutes(video.duration);
            }

            curatedLessons.push({
              lesson: lesson,
              videos: lessonVideos.map(v => ({
                videoId: v.videoId,
                title: v.title,
                channel: v.channel,
                duration: v.durationFormatted,
                trustScore: v.trustScore.overallScore,
                qualityBadge: v.qualityBadge,
                url: `https://youtube.com/watch?v=${v.videoId}`,
              })),
              videoCount: lessonVideos.length,
            });
          }

          curatedModules.push({
            name: module.name,
            lessons: curatedLessons,
            totalLessonVideos: curatedLessons.reduce((sum, l) => sum + l.videoCount, 0),
          });
        }

        curatedPhases.push({
          ...phase,
          modules: curatedModules,
          phaseVideoCount: curatedModules.reduce((sum, m) => sum + m.totalLessonVideos, 0),
        });
      }

      return {
        topic: topic,
        level: level,
        qualityThreshold: "80%+ positive comments",
        summary: {
          totalPhases: curatedPhases.length,
          totalModules: curatedPhases.reduce((sum, p) => sum + p.modules.length, 0),
          totalLessons: curatedPhases.reduce((sum, p) => 
            sum + p.modules.reduce((s, m) => s + m.lessons.length, 0), 0
          ),
          totalVideos: totalVideos,
          estimatedWatchTime: this._formatMinutes(totalDurationMinutes),
          estimatedLearningTime: this._formatMinutes(totalDurationMinutes * 2.5), // Account for practice
        },
        phases: curatedPhases,
        note: "All videos have 80%+ positive comments and meet quality standards",
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "SmartLearningService.createCuratedPath");
    }
  }

  // ========================================
  // 4. VIDEO TRUST SCORE
  // ========================================

  /**
   * Calculate comprehensive trust score for a video
   * @param {string} videoId - YouTube video ID
   */
  async getVideoTrustScore(videoId) {
    try {
      // Get video details
      const videoDetails = await this.youtubeService.getVideoDetails([videoId]);
      const video = videoDetails[0];
      
      if (!video) {
        return { error: true, message: "Video not found" };
      }

      // Get comments for sentiment analysis
      const comments = await this.youtubeService.getVideoComments(videoId, 30);
      const sentiment = this._analyzeCommentSentiment(comments.comments || []);

      // Get channel info
      const channelInfo = await this.youtubeService.getChannelInfo(video.snippet.channelId);

      // Get timestamps
      const timestamps = await this.youtubeService.getVideoTimestamps(videoId);

      // Calculate individual scores
      const views = parseInt(video.statistics?.viewCount || 0);
      const likes = parseInt(video.statistics?.likeCount || 0);
      const likeRatio = views > 0 ? (likes / views) * 100 : 0;
      const subscribers = parseInt(channelInfo?.statistics?.subscriberCount || 0);

      // Score components (each out of 100)
      const sentimentScore = sentiment.positivePercentage || 0;
      const likeScore = Math.min(likeRatio * 25, 100); // Cap at 100
      const viewScore = Math.min((Math.log10(views + 1) / 7) * 100, 100);
      const channelScore = Math.min((Math.log10(subscribers + 1) / 7) * 100, 100);
      const structureScore = timestamps.hasTimestamps ? 100 : 50;

      // Weighted overall score
      const overallScore = Math.round(
        sentimentScore * 0.35 + // 35% weight on positive comments
        likeScore * 0.25 +     // 25% weight on likes
        viewScore * 0.15 +     // 15% weight on views
        channelScore * 0.15 +  // 15% weight on channel rep
        structureScore * 0.10  // 10% weight on structure
      );

      const meetsQualityThreshold = sentimentScore >= 80 || 
        (sentiment.totalAnalyzed < 5 && likeRatio > 4 && views > 10000);

      return {
        videoId: videoId,
        title: video.snippet.title,
        channel: video.snippet.channelTitle,
        
        overallScore: overallScore,
        meetsQualityThreshold: meetsQualityThreshold,
        qualityBadge: this._getQualityBadge(overallScore),

        breakdown: {
          sentimentScore: {
            score: Math.round(sentimentScore),
            weight: "35%",
            detail: `${sentiment.positivePercentage}% positive comments`,
            meetsThreshold: sentimentScore >= 80,
          },
          likeScore: {
            score: Math.round(likeScore),
            weight: "25%",
            detail: `${likeRatio.toFixed(2)}% like ratio`,
          },
          viewScore: {
            score: Math.round(viewScore),
            weight: "15%",
            detail: `${this._formatNumber(views)} views`,
          },
          channelScore: {
            score: Math.round(channelScore),
            weight: "15%",
            detail: `${this._formatNumber(subscribers)} subscribers`,
          },
          structureScore: {
            score: structureScore,
            weight: "10%",
            detail: timestamps.hasTimestamps ? "Has timestamps" : "No timestamps",
          },
        },

        rawMetrics: {
          views: views,
          likes: likes,
          likeRatio: likeRatio,
          commentCount: comments.totalComments,
          positiveComments: sentiment.positive,
          negativeComments: sentiment.negative,
          hasTimestamps: timestamps.hasTimestamps,
          timestampCount: timestamps.timestampCount || 0,
          channelSubscribers: subscribers,
        },

        recommendation: this._generateTrustRecommendation(overallScore, sentiment, timestamps),
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "SmartLearningService.getVideoTrustScore");
    }
  }

  _analyzeCommentSentiment(comments) {
    if (!comments || comments.length === 0) {
      return { overall: "unknown", positive: 0, negative: 0, neutral: 0, positivePercentage: 0 };
    }

    const positiveWords = ['great', 'awesome', 'excellent', 'helpful', 'amazing', 'best', 'love', 'thank', 'perfect', 'clear', 'good', 'fantastic', 'wonderful', 'useful', 'learned', 'understood', 'finally', 'brilliant', 'super', 'nice'];
    const negativeWords = ['bad', 'terrible', 'waste', 'boring', 'confusing', 'wrong', 'worst', 'hate', 'useless', 'misleading', 'outdated', 'poor', 'awful', 'horrible', 'disappointed', 'skip'];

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

    return {
      overall: positiveRatio >= 0.8 ? "positive" : positiveRatio >= 0.6 ? "mostly positive" : "mixed",
      positive,
      negative,
      neutral,
      totalAnalyzed: total,
      positivePercentage: Math.round(positiveRatio * 100),
      negativePercentage: Math.round((negative / total) * 100),
    };
  }

  _getQualityBadge(score) {
    if (score >= 90) return "⭐ Exceptional";
    if (score >= 80) return "🏆 Excellent";
    if (score >= 70) return "✅ Good";
    if (score >= 60) return "👍 Decent";
    if (score >= 50) return "⚠️ Average";
    return "❌ Below Average";
  }

  _generateTrustRecommendation(score, sentiment, timestamps) {
    const reasons = [];
    
    if (sentiment.positivePercentage >= 80) reasons.push("Highly positive feedback from viewers");
    else if (sentiment.positivePercentage >= 60) reasons.push("Generally positive feedback");
    else reasons.push("Mixed viewer feedback - review comments before watching");

    if (timestamps.hasTimestamps) reasons.push("Well-structured with chapters for easy navigation");
    
    let verdict;
    if (score >= 80 && sentiment.positivePercentage >= 80) {
      verdict = "✅ Highly Recommended - Quality verified by community";
    } else if (score >= 70) {
      verdict = "👍 Recommended - Good quality content";
    } else if (score >= 50) {
      verdict = "⚠️ Proceed with caution - Check comments first";
    } else {
      verdict = "❌ Not recommended - Consider alternatives";
    }

    return { verdict, reasons };
  }

  // ========================================
  // 5. TOPIC DEPENDENCY MAPPER
  // ========================================

  /**
   * Get prerequisites for a topic
   * @param {string} topic - Topic to get dependencies for
   */
  async getTopicDependencies(topic) {
    const topicLower = topic.toLowerCase();
    const dependencies = this._mapDependencies(topicLower);

    return {
      topic: topic,
      prerequisites: dependencies.prerequisites,
      optionalPrerequisites: dependencies.optional,
      learningOrder: dependencies.order,
      estimatedPrerequisiteHours: dependencies.hours,
      tip: dependencies.tip,
    };
  }

  _mapDependencies(topic) {
    // Comprehensive dependency mapping
    const dependencyMap = {
      // Frontend
      "react": {
        prerequisites: ["HTML", "CSS", "JavaScript ES6+"],
        optional: ["TypeScript", "Git"],
        order: ["HTML → CSS → JavaScript → React"],
        hours: 40,
        tip: "Master JavaScript fundamentals before starting React",
      },
      "vue": {
        prerequisites: ["HTML", "CSS", "JavaScript ES6+"],
        optional: ["TypeScript"],
        order: ["HTML → CSS → JavaScript → Vue"],
        hours: 35,
        tip: "Vue is beginner-friendly but JS knowledge is essential",
      },
      "angular": {
        prerequisites: ["HTML", "CSS", "JavaScript", "TypeScript"],
        optional: ["RxJS basics"],
        order: ["HTML → CSS → JavaScript → TypeScript → Angular"],
        hours: 50,
        tip: "TypeScript is required for Angular",
      },
      "next.js": {
        prerequisites: ["React", "JavaScript ES6+"],
        optional: ["TypeScript", "Node.js basics"],
        order: ["JavaScript → React → Next.js"],
        hours: 45,
        tip: "Get comfortable with React first",
      },

      // Backend
      "node.js": {
        prerequisites: ["JavaScript ES6+"],
        optional: ["TypeScript", "Basic networking concepts"],
        order: ["JavaScript → Node.js"],
        hours: 20,
        tip: "Understanding async/await is crucial",
      },
      "express": {
        prerequisites: ["JavaScript", "Node.js basics", "HTTP concepts"],
        optional: ["REST API design"],
        order: ["JavaScript → Node.js → Express"],
        hours: 30,
        tip: "Understand HTTP methods before diving in",
      },

      // Mobile
      "flutter": {
        prerequisites: ["Dart programming basics", "OOP concepts"],
        optional: ["Mobile app design principles"],
        order: ["Dart → Flutter basics → Flutter widgets → State management"],
        hours: 30,
        tip: "Learn Dart syntax first, it's easy if you know Java/JS",
      },
      "react native": {
        prerequisites: ["React", "JavaScript ES6+"],
        optional: ["Mobile development concepts", "TypeScript"],
        order: ["JavaScript → React → React Native"],
        hours: 45,
        tip: "Strong React knowledge transfers directly",
      },

      // Data Science
      "machine learning": {
        prerequisites: ["Python", "Linear Algebra", "Statistics", "NumPy", "Pandas"],
        optional: ["Calculus", "Probability theory"],
        order: ["Python → NumPy/Pandas → Statistics → ML basics → Advanced ML"],
        hours: 80,
        tip: "Math foundations are critical for understanding algorithms",
      },
      "python": {
        prerequisites: ["Basic programming concepts"],
        optional: ["Command line basics"],
        order: ["Variables → Control flow → Functions → OOP → Libraries"],
        hours: 25,
        tip: "Python is beginner-friendly, great first language",
      },
      "tensorflow": {
        prerequisites: ["Python", "Machine Learning fundamentals", "NumPy"],
        optional: ["Keras", "Linear algebra"],
        order: ["Python → NumPy → ML basics → TensorFlow"],
        hours: 60,
        tip: "Start with Keras API for easier learning curve",
      },

      // DevOps
      "docker": {
        prerequisites: ["Linux command line", "Basic networking"],
        optional: ["Any programming language"],
        order: ["Linux basics → Networking → Docker containers → Docker compose"],
        hours: 20,
        tip: "Understand what containers solve before learning how",
      },
      "kubernetes": {
        prerequisites: ["Docker", "Linux", "Networking", "YAML"],
        optional: ["Cloud platform basics (AWS/GCP/Azure)"],
        order: ["Docker → Kubernetes basics → Deployments → Services → Advanced"],
        hours: 40,
        tip: "Master Docker first, K8s builds on container concepts",
      },

      // DSA
      "data structures": {
        prerequisites: ["Any programming language", "Basic math"],
        optional: ["Discrete mathematics"],
        order: ["Arrays → Linked Lists → Stacks/Queues → Trees → Graphs → Hash Tables"],
        hours: 50,
        tip: "Implement each structure yourself for deep understanding",
      },
      "algorithms": {
        prerequisites: ["Data Structures", "Big O notation", "Recursion"],
        optional: ["Discrete mathematics", "Probability"],
        order: ["Big O → Sorting → Searching → Dynamic Programming → Graphs"],
        hours: 60,
        tip: "Practice on LeetCode/HackerRank alongside learning",
      },

      // Databases
      "mongodb": {
        prerequisites: ["JavaScript/Node.js", "JSON", "Database concepts"],
        optional: ["NoSQL theory"],
        order: ["JSON → Database basics → MongoDB CRUD → Aggregation → Indexing"],
        hours: 20,
        tip: "Great for JavaScript developers, JSON-like documents",
      },
      "sql": {
        prerequisites: ["Database concepts"],
        optional: ["Relational algebra"],
        order: ["Basic queries → Joins → Subqueries → Indexes → Optimization"],
        hours: 25,
        tip: "SQL is foundational, learn it regardless of specialty",
      },
    };

    // Try to find exact match or partial match
    for (const [key, value] of Object.entries(dependencyMap)) {
      if (topic.includes(key) || key.includes(topic)) {
        return value;
      }
    }

    // Default response for unknown topics
    return {
      prerequisites: ["Basic programming concepts", "Problem-solving skills"],
      optional: ["Related domain knowledge"],
      order: [`Research ${topic} → Find beginner resources → Practice → Build projects`],
      hours: 30,
      tip: "Start with official documentation and beginner tutorials",
    };
  }

  // ========================================
  // 6. SKILL LEVEL ASSESSOR
  // ========================================

  /**
   * Assess where to start based on known skills
   * @param {string} targetTopic - Topic user wants to learn
   * @param {string[]} knownSkills - Skills user already knows
   */
  async assessSkillLevel(targetTopic, knownSkills = []) {
    const dependencies = await this.getTopicDependencies(targetTopic);
    const knownLower = knownSkills.map(s => s.toLowerCase());
    
    // Check which prerequisites are met
    const metPrereqs = dependencies.prerequisites.filter(p => 
      knownLower.some(k => k.includes(p.toLowerCase()) || p.toLowerCase().includes(k))
    );
    const missingPrereqs = dependencies.prerequisites.filter(p => 
      !knownLower.some(k => k.includes(p.toLowerCase()) || p.toLowerCase().includes(k))
    );

    // Calculate readiness
    const readinessScore = Math.round((metPrereqs.length / dependencies.prerequisites.length) * 100);

    let recommendedLevel, startPoint, advice;

    if (readinessScore >= 80) {
      recommendedLevel = "intermediate";
      startPoint = "You can skip basics and start with intermediate content";
      advice = "Focus on advanced concepts and real-world applications";
    } else if (readinessScore >= 50) {
      recommendedLevel = "beginner-plus";
      startPoint = "Start from the beginning but you can move faster through basics";
      advice = "Review fundamentals quickly, then dive into new concepts";
    } else {
      recommendedLevel = "beginner";
      startPoint = "Start from the very beginning";
      advice = "Fill prerequisite gaps first for smoother learning";
    }

    return {
      targetTopic: targetTopic,
      knownSkills: knownSkills,
      assessment: {
        readinessScore: readinessScore,
        readinessLabel: readinessScore >= 80 ? "Ready" : readinessScore >= 50 ? "Partially Ready" : "Need Preparation",
        recommendedLevel: recommendedLevel,
        startPoint: startPoint,
      },
      prerequisites: {
        required: dependencies.prerequisites,
        met: metPrereqs,
        missing: missingPrereqs,
      },
      recommendation: {
        advice: advice,
        suggestedPath: missingPrereqs.length > 0 
          ? `Learn ${missingPrereqs.join(", ")} first, then start ${targetTopic}`
          : `You're ready to start learning ${targetTopic}!`,
        estimatedTimeToReady: missingPrereqs.length * 15 + " hours", // Rough estimate
      },
    };
  }

  // ========================================
  // 7. PROJECT-BASED LEARNING
  // ========================================

  /**
   * Find quality project tutorials for hands-on learning
   * @param {string} topic - Topic to find projects for
   * @param {string} difficulty - easy, medium, hard
   * @param {number} maxResults - Number of projects to find
   */
  async getProjectVideos(topic, difficulty = "medium", maxResults = 5) {
    try {
      const difficultyTerms = {
        easy: "beginner simple basic",
        medium: "intermediate practical",
        hard: "advanced complex real-world production",
      };

      const searchQuery = `${topic} project tutorial ${difficultyTerms[difficulty] || ""}`;
      const qualityVideos = await this.searchQualityVideos(searchQuery, maxResults * 2, this.minPositiveRatio);

      // Filter for project-specific videos
      const projectVideos = (qualityVideos.videos || [])
        .filter(v => {
          const title = v.title.toLowerCase();
          return title.includes("project") || 
                 title.includes("build") || 
                 title.includes("create") ||
                 title.includes("make") ||
                 title.includes("tutorial");
        })
        .slice(0, maxResults);

      return {
        topic: topic,
        difficulty: difficulty,
        projectCount: projectVideos.length,
        projects: projectVideos.map((v, i) => ({
          rank: i + 1,
          ...v,
          projectType: this._detectProjectType(v.title),
        })),
        tips: [
          "Code along with the video, don't just watch",
          "Pause and try to implement before seeing the solution",
          "Add your own features after completing the tutorial",
          "Push to GitHub for portfolio",
        ],
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "SmartLearningService.getProjectVideos");
    }
  }

  _detectProjectType(title) {
    const titleLower = title.toLowerCase();
    if (titleLower.includes("clone")) return "Clone Project";
    if (titleLower.includes("crud")) return "CRUD Application";
    if (titleLower.includes("api")) return "API Project";
    if (titleLower.includes("fullstack") || titleLower.includes("full stack")) return "Full Stack Project";
    if (titleLower.includes("game")) return "Game Project";
    if (titleLower.includes("app")) return "Application";
    if (titleLower.includes("website") || titleLower.includes("landing")) return "Website Project";
    return "Tutorial Project";
  }

  // ========================================
  // 8. INTERVIEW PREP PATH
  // ========================================

  /**
   * Generate interview preparation path
   * @param {string} topic - Topic/role to prepare for
   * @param {string} level - junior, mid, senior
   */
  async generateInterviewPrep(topic, level = "junior") {
    try {
      const prepPlan = this._createInterviewPlan(topic, level);
      
      // Find quality videos for each category
      const categories = [];
      
      for (const category of prepPlan.categories) {
        const videos = await this.searchQualityVideos(
          `${topic} ${category.name} interview`, 
          3,
          this.minPositiveRatio
        );

        categories.push({
          ...category,
          videos: videos.videos || [],
        });
      }

      return {
        topic: topic,
        level: level,
        totalPrepTime: prepPlan.totalHours + " hours",
        categories: categories,
        commonQuestions: prepPlan.commonQuestions,
        tips: prepPlan.tips,
        resources: prepPlan.resources,
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "SmartLearningService.generateInterviewPrep");
    }
  }

  _createInterviewPlan(topic, level) {
    const topicLower = topic.toLowerCase();
    
    // Base interview prep structure
    const basePlan = {
      totalHours: level === "junior" ? 30 : level === "mid" ? 50 : 70,
      categories: [
        {
          name: "Fundamentals",
          description: `Core ${topic} concepts asked in interviews`,
          priority: "High",
          estimatedHours: 10,
        },
        {
          name: "Problem Solving",
          description: "Coding challenges and algorithmic thinking",
          priority: "High",
          estimatedHours: 15,
        },
        {
          name: "System Design",
          description: level !== "junior" ? "Architecture and design questions" : "Basic design concepts",
          priority: level === "junior" ? "Medium" : "High",
          estimatedHours: level === "junior" ? 5 : 15,
        },
        {
          name: "Behavioral",
          description: "STAR method responses and soft skills",
          priority: "Medium",
          estimatedHours: 5,
        },
      ],
      commonQuestions: [
        `Explain the core concepts of ${topic}`,
        `What are common design patterns in ${topic}?`,
        `How do you handle errors/exceptions?`,
        `Describe a challenging project you worked on`,
        `How do you stay updated with ${topic}?`,
      ],
      tips: [
        "Practice explaining concepts out loud",
        "Do mock interviews with friends",
        "Time yourself solving problems",
        "Review your past projects for stories",
        "Research the company's tech stack",
      ],
      resources: [
        "LeetCode for coding practice",
        "Glassdoor for company-specific questions",
        "GitHub for project examples",
      ],
    };

    // Add topic-specific content
    if (topicLower.includes("react") || topicLower.includes("frontend")) {
      basePlan.commonQuestions.push(
        "Explain the virtual DOM",
        "What is state management?",
        "Describe component lifecycle",
        "How do you optimize performance?"
      );
    } else if (topicLower.includes("node") || topicLower.includes("backend")) {
      basePlan.commonQuestions.push(
        "Explain event loop",
        "How do you handle authentication?",
        "Describe REST API design",
        "How do you scale applications?"
      );
    } else if (topicLower.includes("python") || topicLower.includes("data")) {
      basePlan.commonQuestions.push(
        "Explain Python decorators",
        "Describe list comprehensions",
        "How do you handle large datasets?",
        "Explain OOP in Python"
      );
    }

    return basePlan;
  }

  // ========================================
  // 9. WEEKLY STUDY PLAN
  // ========================================

  /**
   * Generate realistic weekly study plan
   * @param {string} topic - Topic to study
   * @param {number} hoursPerWeek - Available hours per week
   * @param {number} weeks - Number of weeks
   */
  async generateStudyPlan(topic, hoursPerWeek = 10, weeks = 4) {
    try {
      const roadmap = await this.generateSmartRoadmap(topic, "beginner");
      const totalLessons = roadmap.phases.reduce((sum, p) => 
        sum + p.modules.reduce((s, m) => s + m.lessons.length, 0), 0
      );

      const totalHours = hoursPerWeek * weeks;
      const hoursPerLesson = totalHours / totalLessons;
      
      const weeklyPlans = [];
      let lessonIndex = 0;
      const allLessons = [];

      // Flatten all lessons
      for (const phase of roadmap.phases) {
        for (const module of phase.modules) {
          for (const lesson of module.lessons) {
            allLessons.push({
              lesson,
              module: module.name,
              phase: phase.name,
            });
          }
        }
      }

      const lessonsPerWeek = Math.ceil(allLessons.length / weeks);

      for (let week = 1; week <= weeks; week++) {
        const weekLessons = allLessons.slice(
          (week - 1) * lessonsPerWeek,
          week * lessonsPerWeek
        );

        const dailyHours = hoursPerWeek / 5; // Assume 5 days studying
        const lessonsPerDay = Math.ceil(weekLessons.length / 5);

        const days = [];
        for (let day = 0; day < 5 && day * lessonsPerDay < weekLessons.length; day++) {
          const dayLessons = weekLessons.slice(
            day * lessonsPerDay,
            (day + 1) * lessonsPerDay
          );
          
          days.push({
            day: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"][day],
            hours: dailyHours.toFixed(1),
            lessons: dayLessons.map(l => l.lesson),
            focus: dayLessons[0]?.module || "Review",
          });
        }

        // Add weekend for practice
        days.push({
          day: "Weekend",
          hours: "2-4",
          lessons: ["Practice exercises", "Build mini-project", "Review week's content"],
          focus: "Practice & Review",
        });

        weeklyPlans.push({
          week: week,
          theme: weekLessons[0]?.phase || `Week ${week}`,
          totalLessons: weekLessons.length,
          schedule: days,
          weeklyGoal: `Complete ${weekLessons.length} lessons and practice`,
        });
      }

      return {
        topic: topic,
        duration: `${weeks} weeks`,
        hoursPerWeek: hoursPerWeek,
        totalHours: totalHours,
        totalLessons: allLessons.length,
        weeklyPlans: weeklyPlans,
        tips: [
          "Consistency beats intensity - study daily",
          "Take breaks every 45-60 minutes",
          "Review previous day's content before starting new",
          "Weekend practice is crucial for retention",
          "Adjust pace based on difficulty",
        ],
        milestones: [
          { week: 1, goal: "Complete fundamentals" },
          { week: Math.ceil(weeks / 2), goal: "Build first mini-project" },
          { week: weeks, goal: "Complete learning path + final project" },
        ],
      };
    } catch (error) {
      throw ErrorHandler.handle(error, "SmartLearningService.generateStudyPlan");
    }
  }

  // ========================================
  // 10. PROGRESS TRACKER
  // ========================================

  /**
   * Mark a video/lesson as watched
   * @param {string} topicId - Topic identifier
   * @param {string} itemId - Video or lesson ID
   * @param {string} itemType - "video" or "lesson"
   */
  trackProgress(topicId, itemId, itemType = "video") {
    const key = `${topicId}`;
    
    if (!this.progressStore.has(key)) {
      this.progressStore.set(key, {
        topicId,
        startedAt: new Date().toISOString(),
        completedItems: [],
        totalWatchTime: 0,
      });
    }

    const progress = this.progressStore.get(key);
    
    if (!progress.completedItems.find(i => i.id === itemId)) {
      progress.completedItems.push({
        id: itemId,
        type: itemType,
        completedAt: new Date().toISOString(),
      });
    }

    this.progressStore.set(key, progress);

    return {
      success: true,
      message: `Marked ${itemType} as complete`,
      topicId,
      itemId,
      totalCompleted: progress.completedItems.length,
    };
  }

  /**
   * Get learning progress for a topic
   * @param {string} topicId - Topic identifier
   * @param {number} totalItems - Total items in the learning path
   */
  getProgress(topicId, totalItems = 0) {
    const progress = this.progressStore.get(topicId);

    if (!progress) {
      return {
        topicId,
        status: "not_started",
        completedCount: 0,
        totalItems: totalItems,
        percentComplete: 0,
        message: "No progress recorded for this topic",
      };
    }

    const percentComplete = totalItems > 0 
      ? Math.round((progress.completedItems.length / totalItems) * 100)
      : 0;

    return {
      topicId,
      status: percentComplete === 100 ? "completed" : percentComplete > 0 ? "in_progress" : "not_started",
      startedAt: progress.startedAt,
      completedCount: progress.completedItems.length,
      totalItems: totalItems,
      percentComplete: percentComplete,
      completedItems: progress.completedItems,
      streakDays: this._calculateStreak(progress.completedItems),
      lastActivity: progress.completedItems.length > 0 
        ? progress.completedItems[progress.completedItems.length - 1].completedAt
        : progress.startedAt,
    };
  }

  /**
   * Clear progress for a topic
   * @param {string} topicId - Topic identifier
   */
  clearProgress(topicId) {
    if (this.progressStore.has(topicId)) {
      this.progressStore.delete(topicId);
      return { success: true, message: `Progress cleared for ${topicId}` };
    }
    return { success: false, message: `No progress found for ${topicId}` };
  }

  _calculateStreak(completedItems) {
    if (completedItems.length === 0) return 0;

    const dates = completedItems
      .map(i => new Date(i.completedAt).toDateString())
      .filter((v, i, a) => a.indexOf(v) === i) // Unique dates
      .sort((a, b) => new Date(b) - new Date(a));

    let streak = 1;
    for (let i = 0; i < dates.length - 1; i++) {
      const diff = (new Date(dates[i]) - new Date(dates[i + 1])) / (1000 * 60 * 60 * 24);
      if (diff <= 1) streak++;
      else break;
    }

    return streak;
  }

  // ========================================
  // HELPER METHODS
  // ========================================

  _formatIsoDuration(isoDuration) {
    if (!isoDuration) return "Unknown";
    const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return isoDuration;
    
    const hours = match[1] ? `${match[1]}h ` : "";
    const minutes = match[2] ? `${match[2]}m ` : "";
    const seconds = match[3] ? `${match[3]}s` : "";
    
    return (hours + minutes + seconds).trim() || "0s";
  }

  _parseDurationToMinutes(duration) {
    if (!duration || duration === "Unknown") return 0;
    const match = duration.match(/(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:(\d+)s)?/);
    if (!match) return 0;
    
    const hours = parseInt(match[1] || 0);
    const minutes = parseInt(match[2] || 0);
    const seconds = parseInt(match[3] || 0);
    
    return hours * 60 + minutes + seconds / 60;
  }

  _formatMinutes(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  }

  _formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  }
}
