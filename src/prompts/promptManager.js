/**
 * Prompt Manager
 * Manages saved prompts for precise, dynamic interactions
 * 
 * Prompts provide structured, reusable templates that guide AI interactions
 * making responses more precise and contextually relevant.
 */

import { TopicTree } from "../models/TopicTree.js";
import { config } from "../config/config.js";

export class PromptManager {
  constructor() {
    this.prompts = this._definePrompts();
  }

  /**
   * Define all available prompts with their schemas and templates
   */
  _definePrompts() {
    return {
      // ========================================
      // LEARNING PATH PROMPTS
      // ========================================
      
      "create-learning-journey": {
        name: "create-learning-journey",
        description: "Create a personalized learning journey with context-aware recommendations. This prompt helps the AI understand your background and goals to generate better learning paths.",
        arguments: [
          {
            name: "skill",
            description: "The skill you want to learn (e.g., 'Flutter Developer', 'MERN Stack', 'Data Structures')",
            required: true,
          },
          {
            name: "experience_level",
            description: "Your current experience: beginner, intermediate, or advanced",
            required: false,
          },
          {
            name: "time_commitment",
            description: "Hours per week you can dedicate (e.g., '5', '10', '20')",
            required: false,
          },
          {
            name: "learning_style",
            description: "Preferred style: 'project-based', 'theory-first', or 'mixed'",
            required: false,
          },
        ],
      },

      "weekly-study-plan": {
        name: "weekly-study-plan",
        description: "Generate a detailed weekly study plan with specific video recommendations and practice exercises.",
        arguments: [
          {
            name: "topic",
            description: "The specific topic for this week (e.g., 'Flutter Widgets', 'React Hooks')",
            required: true,
          },
          {
            name: "skill_level",
            description: "Current skill level for this topic",
            required: false,
          },
          {
            name: "focus_areas",
            description: "Comma-separated areas to focus on (e.g., 'practical coding, debugging')",
            required: false,
          },
        ],
      },

      "skill-assessment": {
        name: "skill-assessment",
        description: "Assess your current skill level and get personalized recommendations for improvement.",
        arguments: [
          {
            name: "skill",
            description: "The skill to assess (e.g., 'JavaScript', 'Flutter', 'React')",
            required: true,
          },
          {
            name: "known_concepts",
            description: "Comma-separated concepts you already know",
            required: false,
          },
          {
            name: "struggling_areas",
            description: "Areas you find challenging",
            required: false,
          },
        ],
      },

      // ========================================
      // VIDEO RESEARCH PROMPTS
      // ========================================

      "deep-dive-topic": {
        name: "deep-dive-topic",
        description: "Perform a comprehensive research on a specific programming topic with curated video resources.",
        arguments: [
          {
            name: "topic",
            description: "The topic to research in depth",
            required: true,
          },
          {
            name: "aspects",
            description: "Specific aspects to cover (e.g., 'fundamentals, best practices, common mistakes')",
            required: false,
          },
          {
            name: "output_format",
            description: "Format: 'summary', 'detailed', or 'actionable-steps'",
            required: false,
          },
        ],
      },

      "compare-technologies": {
        name: "compare-technologies",
        description: "Compare two or more technologies/frameworks with video resources for each.",
        arguments: [
          {
            name: "technologies",
            description: "Comma-separated technologies to compare (e.g., 'React, Vue, Angular')",
            required: true,
          },
          {
            name: "comparison_criteria",
            description: "What to compare (e.g., 'learning curve, job market, performance')",
            required: false,
          },
        ],
      },

      "debug-learning": {
        name: "debug-learning",
        description: "Get help understanding a specific error or concept you're stuck on, with targeted video explanations.",
        arguments: [
          {
            name: "problem",
            description: "Describe the problem or concept you're stuck on",
            required: true,
          },
          {
            name: "technology",
            description: "The technology/framework involved",
            required: true,
          },
          {
            name: "what_tried",
            description: "What you've already tried",
            required: false,
          },
        ],
      },

      // ========================================
      // CAREER & PROJECT PROMPTS
      // ========================================

      "project-roadmap": {
        name: "project-roadmap",
        description: "Create a project-based learning roadmap where you build real projects while learning.",
        arguments: [
          {
            name: "target_project",
            description: "The type of project you want to build (e.g., 'e-commerce app', 'social media clone')",
            required: true,
          },
          {
            name: "tech_stack",
            description: "Preferred tech stack or 'recommend' for suggestions",
            required: false,
          },
          {
            name: "timeline",
            description: "Target completion timeline (e.g., '1 month', '3 months')",
            required: false,
          },
        ],
      },

      "interview-prep": {
        name: "interview-prep",
        description: "Prepare for technical interviews with curated video resources and practice recommendations.",
        arguments: [
          {
            name: "role",
            description: "Target role (e.g., 'Frontend Developer', 'Full Stack Developer')",
            required: true,
          },
          {
            name: "company_type",
            description: "Type: 'startup', 'big-tech', 'enterprise', or 'any'",
            required: false,
          },
          {
            name: "focus_areas",
            description: "Specific areas (e.g., 'system design, coding, behavioral')",
            required: false,
          },
        ],
      },

      // ========================================
      // DYNAMIC CONTEXT PROMPTS
      // ========================================

      "continue-learning": {
        name: "continue-learning",
        description: "Continue from where you left off in your learning journey with smart suggestions.",
        arguments: [
          {
            name: "last_topic",
            description: "The last topic you studied",
            required: true,
          },
          {
            name: "completion_status",
            description: "How much you completed: 'fully', 'partially', or 'just-started'",
            required: false,
          },
          {
            name: "confidence_level",
            description: "Your confidence: 'low', 'medium', or 'high'",
            required: false,
          },
        ],
      },

      "quick-refresh": {
        name: "quick-refresh",
        description: "Get a quick refresher on a topic you learned before with condensed video content.",
        arguments: [
          {
            name: "topic",
            description: "Topic to refresh",
            required: true,
          },
          {
            name: "time_available",
            description: "Time available in minutes (e.g., '15', '30', '60')",
            required: false,
          },
        ],
      },

      // ========================================
      // BEST RECENT VIDEOS & QUICK LEARNING
      // ========================================

      "find-best-recent": {
        name: "find-best-recent",
        description: "Find the BEST and most RECENT videos on any topic. Filters by recency, quality signals (views, likes), and educational value. Perfect for staying up-to-date with latest tutorials.",
        arguments: [
          {
            name: "topic",
            description: "Topic to find videos for (e.g., 'React 19 features', 'Python 3.12', 'AI agents')",
            required: true,
          },
          {
            name: "recency",
            description: "How recent: 'this-week', 'this-month', 'this-year', or 'any' (default: 'this-year')",
            required: false,
          },
          {
            name: "min_duration",
            description: "Minimum video length: 'short' (<10min), 'medium' (10-30min), 'long' (>30min)",
            required: false,
          },
          {
            name: "content_type",
            description: "Type: 'tutorial', 'crash-course', 'deep-dive', 'news', or 'any'",
            required: false,
          },
        ],
      },

      "learn-in-one-hour": {
        name: "learn-in-one-hour",
        description: "Learn a topic in approximately 1 hour with curated video sequence. Perfect for quick skill acquisition.",
        arguments: [
          {
            name: "topic",
            description: "What you want to learn in 1 hour",
            required: true,
          },
          {
            name: "prior_knowledge",
            description: "What you already know (helps skip basics)",
            required: false,
          },
          {
            name: "goal",
            description: "Specific goal: 'understand-basics', 'build-something', 'prepare-interview'",
            required: false,
          },
        ],
      },

      "learn-before-tomorrow": {
        name: "learn-before-tomorrow",
        description: "Emergency learning! Need to understand something by tomorrow? Get an optimized crash-course plan.",
        arguments: [
          {
            name: "topic",
            description: "What you need to learn urgently",
            required: true,
          },
          {
            name: "hours_available",
            description: "How many hours you can dedicate tonight (default: 3)",
            required: false,
          },
          {
            name: "purpose",
            description: "Why: 'exam', 'interview', 'presentation', 'work-task', 'meeting'",
            required: false,
          },
        ],
      },

      "weekend-deep-dive": {
        name: "weekend-deep-dive",
        description: "Plan a productive weekend learning session (6-10 hours total). Go from zero to competent.",
        arguments: [
          {
            name: "topic",
            description: "Topic for weekend mastery",
            required: true,
          },
          {
            name: "total_hours",
            description: "Total hours available (default: 8)",
            required: false,
          },
          {
            name: "include_project",
            description: "Include a hands-on project? 'yes' or 'no' (default: yes)",
            required: false,
          },
        ],
      },

      "daily-micro-learning": {
        name: "daily-micro-learning",
        description: "Set up a micro-learning plan: 15-20 min/day learning routine. Build consistent habits.",
        arguments: [
          {
            name: "topic",
            description: "Topic to learn gradually",
            required: true,
          },
          {
            name: "daily_minutes",
            description: "Minutes per day (default: 20)",
            required: false,
          },
          {
            name: "days",
            description: "Number of days for the plan (default: 7)",
            required: false,
          },
        ],
      },

      "whats-new-in": {
        name: "whats-new-in",
        description: "Discover what's new in a technology/framework. Stay updated with latest features and changes.",
        arguments: [
          {
            name: "technology",
            description: "Technology to check (e.g., 'React', 'Next.js', 'Python', 'TypeScript')",
            required: true,
          },
          {
            name: "version",
            description: "Specific version (optional, e.g., '19', '3.12', '5.0')",
            required: false,
          },
          {
            name: "focus",
            description: "Focus: 'breaking-changes', 'new-features', 'migration-guide', 'all'",
            required: false,
          },
        ],
      },

      "explain-like-im-five": {
        name: "explain-like-im-five",
        description: "Find beginner-friendly explanations for complex topics. No jargon, simple analogies.",
        arguments: [
          {
            name: "concept",
            description: "Complex concept to understand simply (e.g., 'Docker', 'Kubernetes', 'OAuth')",
            required: true,
          },
          {
            name: "context",
            description: "Why you need to understand it (helps find relevant examples)",
            required: false,
          },
        ],
      },

      "code-along-project": {
        name: "code-along-project",
        description: "Find the best code-along/build-along tutorials where you create a real project.",
        arguments: [
          {
            name: "project_type",
            description: "Type of project (e.g., 'todo app', 'e-commerce', 'portfolio', 'API')",
            required: true,
          },
          {
            name: "tech_stack",
            description: "Preferred technologies (e.g., 'React + Node', 'Python Flask')",
            required: false,
          },
          {
            name: "max_duration",
            description: "Max video length in hours (default: 4)",
            required: false,
          },
        ],
      },
    };
  }

  /**
   * List all available prompts
   */
  listPrompts() {
    return Object.values(this.prompts).map((prompt) => ({
      name: prompt.name,
      description: prompt.description,
      arguments: prompt.arguments,
    }));
  }

  /**
   * Get a specific prompt with arguments resolved
   */
  getPrompt(name, args = {}) {
    const promptDef = this.prompts[name];
    
    if (!promptDef) {
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Unknown prompt: ${name}. Available prompts: ${Object.keys(this.prompts).join(", ")}`,
            },
          },
        ],
      };
    }

    const promptContent = this._buildPromptContent(name, args);
    
    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: promptContent,
          },
        },
      ],
    };
  }

  /**
   * Build dynamic prompt content based on prompt type and arguments
   */
  _buildPromptContent(name, args) {
    const availablePaths = TopicTree.getAvailablePaths();
    const availableLevels = config.learning.availableLevels;

    switch (name) {
      case "create-learning-journey":
        return this._buildLearningJourneyPrompt(args, availablePaths, availableLevels);
      
      case "weekly-study-plan":
        return this._buildWeeklyPlanPrompt(args);
      
      case "skill-assessment":
        return this._buildSkillAssessmentPrompt(args, availablePaths);
      
      case "deep-dive-topic":
        return this._buildDeepDivePrompt(args);
      
      case "compare-technologies":
        return this._buildComparisonPrompt(args);
      
      case "debug-learning":
        return this._buildDebugLearningPrompt(args);
      
      case "project-roadmap":
        return this._buildProjectRoadmapPrompt(args);
      
      case "interview-prep":
        return this._buildInterviewPrepPrompt(args);
      
      case "continue-learning":
        return this._buildContinueLearningPrompt(args);
      
      case "quick-refresh":
        return this._buildQuickRefreshPrompt(args);
      
      case "find-best-recent":
        return this._buildFindBestRecentPrompt(args);
      
      case "learn-in-one-hour":
        return this._buildLearnInOneHourPrompt(args);
      
      case "learn-before-tomorrow":
        return this._buildLearnBeforeTomorrowPrompt(args);
      
      case "weekend-deep-dive":
        return this._buildWeekendDeepDivePrompt(args);
      
      case "daily-micro-learning":
        return this._buildDailyMicroLearningPrompt(args);
      
      case "whats-new-in":
        return this._buildWhatsNewInPrompt(args);
      
      case "explain-like-im-five":
        return this._buildExplainLikeImFivePrompt(args);
      
      case "code-along-project":
        return this._buildCodeAlongProjectPrompt(args);
      
      default:
        return `Execute prompt: ${name} with args: ${JSON.stringify(args)}`;
    }
  }

  // ========================================
  // PROMPT BUILDERS
  // ========================================

  _buildLearningJourneyPrompt(args, availablePaths, availableLevels) {
    const skill = args.skill || "programming";
    const level = args.experience_level || "beginner";
    const hours = args.time_commitment || "10";
    const style = args.learning_style || "mixed";

    return `# Create Personalized Learning Journey

## Learner Profile
- **Target Skill**: ${skill}
- **Current Level**: ${level}
- **Weekly Time Commitment**: ${hours} hours
- **Learning Style Preference**: ${style}

## 🎉 Dynamic Learning Paths
Learning paths are now **fully dynamic**! You can learn ANY topic - not limited to pre-defined paths.

## Suggested Categories (for inspiration)
${availablePaths.map(p => `- ${p}`).join("\n")}

## Available Levels
${availableLevels.map(l => `- ${l}`).join("\n")}

## Instructions for AI
1. Use \`generate_learning_path\` with goal="${skill}" and level="${level}" - works for ANY topic!
2. The system will dynamically generate a curriculum with YouTube videos
3. Consider the ${hours} hours/week constraint when recommending content volume
4. For "${style}" learning style:
   ${style === "project-based" ? "- Prioritize hands-on tutorials and build-along videos" : ""}
   ${style === "theory-first" ? "- Start with conceptual explanations before practical videos" : ""}
   ${style === "mixed" ? "- Balance theory videos with practical coding tutorials" : ""}

## Expected Output
Provide a structured learning path with:
1. Week-by-week breakdown (adjust based on ${hours}hrs/week availability)
2. Curated video recommendations for each topic
3. Estimated time per video/section
4. Practical exercises or mini-projects for each week
5. Milestones to track progress`;
  }

  _buildWeeklyPlanPrompt(args) {
    const topic = args.topic || "programming basics";
    const level = args.skill_level || "beginner";
    const focus = args.focus_areas || "understanding concepts, hands-on practice";

    return `# Weekly Study Plan Generator

## This Week's Focus
- **Topic**: ${topic}
- **Skill Level**: ${level}
- **Focus Areas**: ${focus}

## Instructions for AI
1. Use \`search_youtube\` to find videos for "${topic}" suitable for ${level} level
2. Filter and organize videos by:
   - Conceptual/theory videos (watch first)
   - Tutorial/coding videos (follow along)
   - Project/practice videos (apply knowledge)
3. Consider focus areas: ${focus}

## Expected Output
Provide a detailed 7-day plan:

### Day 1-2: Foundation
- Theory videos to watch
- Key concepts to understand
- Notes to take

### Day 3-4: Practice
- Coding tutorials to follow
- Exercises to complete

### Day 5-6: Application
- Mini-project ideas
- Challenge problems

### Day 7: Review
- Recap videos
- Self-assessment questions
- What to focus on next week`;
  }

  _buildSkillAssessmentPrompt(args, availablePaths) {
    const skill = args.skill || "programming";
    const known = args.known_concepts || "basic syntax";
    const struggling = args.struggling_areas || "not specified";

    return `# Skill Assessment & Recommendations

## Assessment Details
- **Skill to Assess**: ${skill}
- **Concepts Already Known**: ${known}
- **Struggling Areas**: ${struggling}

## Instructions for AI
1. Check if "${skill}" has a pre-built learning path using \`get_available_paths\`
2. Based on known concepts (${known}), determine appropriate starting level
3. For struggling areas (${struggling}), use \`search_youtube\` to find targeted resources
4. Create a personalized improvement plan

## Expected Output
1. **Current Level Assessment**: Based on ${known}, estimate beginner/intermediate/advanced
2. **Skill Gap Analysis**: What's missing between current knowledge and mastery
3. **Priority Topics**: Ordered list of what to learn next
4. **Video Recommendations**: Specific videos for each struggling area
5. **Practice Suggestions**: Exercises to reinforce weak areas
6. **Timeline**: Realistic timeline to reach next level`;
  }

  _buildDeepDivePrompt(args) {
    const topic = args.topic || "programming concept";
    const aspects = args.aspects || "fundamentals, best practices, advanced techniques";
    const format = args.output_format || "detailed";

    return `# Deep Dive Research: ${topic}

## Research Parameters
- **Topic**: ${topic}
- **Aspects to Cover**: ${aspects}
- **Output Format**: ${format}

## Instructions for AI
1. Break down "${topic}" into searchable sub-topics based on: ${aspects}
2. Use \`search_youtube\` for each aspect with appropriate search queries
3. Gather comprehensive resources covering all aspects
4. Organize findings based on ${format} format preference

## Expected Output (${format} format)
${format === "summary" ? `
- Brief overview (2-3 sentences per aspect)
- Top 3 videos for each aspect
- Quick takeaways` : ""}
${format === "detailed" ? `
- Comprehensive explanation of each aspect
- Multiple video resources per aspect
- In-depth analysis and connections between concepts
- Common pitfalls and how to avoid them` : ""}
${format === "actionable-steps" ? `
- Step-by-step learning guide
- Specific videos to watch in order
- Checkpoints and milestones
- Hands-on exercises after each section` : ""}`;
  }

  _buildComparisonPrompt(args) {
    const techs = args.technologies || "React, Vue";
    const criteria = args.comparison_criteria || "learning curve, ecosystem, job market, performance";

    return `# Technology Comparison: ${techs}

## Comparison Parameters
- **Technologies**: ${techs}
- **Criteria**: ${criteria}

## Instructions for AI
1. For each technology in [${techs}]:
   - Use \`search_youtube\` to find introductory/overview videos
   - Search for "${tech} vs" comparison videos
2. Analyze based on criteria: ${criteria}
3. Find unbiased comparison resources

## Expected Output
| Criteria | ${techs.split(",").map(t => t.trim()).join(" | ")} |
|----------|${techs.split(",").map(() => "---").join("|")}|
${criteria.split(",").map(c => `| ${c.trim()} | [Analysis] |`).join("\n")}

### Detailed Analysis
For each technology:
- Best use cases
- Pros and cons
- Learning resources (videos)
- When to choose this over others

### Recommendation
Based on the comparison, provide a recommendation with reasoning.`;
  }

  _buildDebugLearningPrompt(args) {
    const problem = args.problem || "concept not understood";
    const tech = args.technology || "programming";
    const tried = args.what_tried || "reading documentation";

    return `# Debug Learning: Understanding ${problem}

## Problem Context
- **Issue/Concept**: ${problem}
- **Technology**: ${tech}
- **What You've Tried**: ${tried}

## Instructions for AI
1. Use \`search_youtube\` for "${tech} ${problem} explained" and similar queries
2. Find videos that:
   - Explain the concept from different angles
   - Show common mistakes and solutions
   - Provide visual explanations
3. Consider what's already been tried: ${tried}

## Expected Output
1. **Why This Is Confusing**: Common reasons people struggle with ${problem}
2. **Core Concept Explained**: Simple explanation of the concept
3. **Video Resources**:
   - Beginner-friendly explanation videos
   - Visual/animated explanations
   - Code walkthrough videos
4. **Practical Exercise**: A simple exercise to test understanding
5. **Related Concepts**: What else to learn to fully grasp this`;
  }

  _buildProjectRoadmapPrompt(args) {
    const project = args.target_project || "web application";
    const stack = args.tech_stack || "recommend";
    const timeline = args.timeline || "flexible";

    return `# Project-Based Learning Roadmap

## Project Goal
- **Target Project**: ${project}
- **Tech Stack**: ${stack === "recommend" ? "Please recommend based on project type" : stack}
- **Timeline**: ${timeline}

## Instructions for AI
1. If tech stack is "recommend", use \`get_available_paths\` to suggest appropriate learning paths
2. Break down "${project}" into buildable milestones
3. Use \`search_youtube\` to find tutorials for each milestone
4. Match videos to project phases

## Expected Output
### Tech Stack Recommendation
${stack === "recommend" ? "- Recommended technologies with reasoning" : `- Using: ${stack}`}

### Project Phases & Learning
| Phase | What to Build | Skills Needed | Video Resources |
|-------|---------------|---------------|-----------------|
| 1. Setup | Project structure | Basic setup | [Videos] |
| 2. Core | Main features | [Skills] | [Videos] |
| 3. Polish | UI/UX, testing | [Skills] | [Videos] |
| 4. Deploy | Deployment | DevOps basics | [Videos] |

### Milestone Breakdown
For each phase, provide:
- Specific features to implement
- YouTube tutorials to follow
- Estimated time (fitting ${timeline} timeline)
- Success criteria`;
  }

  _buildInterviewPrepPrompt(args) {
    const role = args.role || "Software Developer";
    const company = args.company_type || "any";
    const focus = args.focus_areas || "coding, system design, behavioral";

    return `# Interview Preparation: ${role}

## Interview Context
- **Target Role**: ${role}
- **Company Type**: ${company}
- **Focus Areas**: ${focus}

## Instructions for AI
1. Use \`search_youtube\` for "${role} interview preparation" and related queries
2. Find resources for each focus area: ${focus}
3. Consider ${company} company type expectations

## Expected Output
### Interview Roadmap (4-8 weeks)

#### Week 1-2: Foundations
${focus.includes("coding") ? "- Data structures & algorithms videos\n- LeetCode/practice problem tutorials" : ""}
${focus.includes("system design") ? "- System design fundamentals videos" : ""}

#### Week 3-4: Deep Dive
- Role-specific technical topics for ${role}
- ${company !== "any" ? `${company}-specific interview style videos` : "General interview technique videos"}

#### Week 5-6: Practice
- Mock interview videos
- Common question walkthroughs

#### Week 7-8: Final Prep
- Review and weak area focus
- Behavioral interview preparation

### Resource Categories
1. **Must Watch**: Essential videos for any ${role} interview
2. **${company} Specific**: Tailored for ${company} companies
3. **Quick Reviews**: Last-minute refresher content`;
  }

  _buildContinueLearningPrompt(args) {
    const lastTopic = args.last_topic || "previous topic";
    const status = args.completion_status || "partially";
    const confidence = args.confidence_level || "medium";

    return `# Continue Learning Journey

## Current Status
- **Last Topic Studied**: ${lastTopic}
- **Completion Status**: ${status}
- **Confidence Level**: ${confidence}

## Instructions for AI
1. Based on "${lastTopic}" and ${confidence} confidence, determine next steps
2. If ${status} completed:
   ${status === "fully" ? "- Move to next logical topic" : ""}
   ${status === "partially" ? "- Suggest completion resources first" : ""}
   ${status === "just-started" ? "- Focus on foundational videos for this topic" : ""}
3. Use \`search_youtube\` for appropriate continuation content

## Expected Output
### Current Progress Assessment
- What you've likely learned from ${lastTopic}
- Gaps to address (based on ${confidence} confidence)

### Recommended Next Steps
${status !== "fully" ? `
#### Complete Current Topic First
- Videos to finish ${lastTopic}
- Quick exercises to solidify understanding
` : ""}

#### Next Topic Suggestions
Based on ${lastTopic}, the natural progression is:
1. [Topic A] - Why it follows
2. [Topic B] - Alternative path

### Today's Learning Session
- Specific videos to watch today
- Estimated time needed
- Goal for this session`;
  }

  _buildQuickRefreshPrompt(args) {
    const topic = args.topic || "programming concept";
    const time = args.time_available || "30";

    return `# Quick Refresh: ${topic}

## Refresh Parameters
- **Topic**: ${topic}
- **Time Available**: ${time} minutes

## Instructions for AI
1. Use \`search_youtube\` for "${topic} quick review" or "${topic} in X minutes"
2. Find SHORT videos (preferably under ${Math.floor(time / 2)} minutes each)
3. Prioritize recap/summary style content

## Expected Output
### ${time}-Minute Refresh Plan

#### Videos (Total: ~${Math.floor(time * 0.7)} min)
| Video | Duration | Key Points |
|-------|----------|------------|
| [Title] | X min | [What you'll refresh] |

#### Quick Reference
- Key concepts in ${topic}
- Common gotchas to remember
- Cheat sheet / quick tips

#### Self-Check Questions
5 quick questions to verify you remember the key concepts

### If You Need More Time
- Additional resources for deeper review
- When ${time} minutes isn't enough`;
  }

  // ========================================
  // NEW PROMPT BUILDERS: Best Recent & Quick Learning
  // ========================================

  _buildFindBestRecentPrompt(args) {
    const topic = args.topic || "programming";
    const recency = args.recency || "this-year";
    const minDuration = args.min_duration || "any";
    const contentType = args.content_type || "any";

    const recencyMap = {
      "this-week": "uploaded in the last 7 days",
      "this-month": "uploaded in the last 30 days",
      "this-year": "uploaded in 2024-2025",
      "any": "any upload date"
    };

    const durationMap = {
      "short": "under 10 minutes",
      "medium": "10-30 minutes",
      "long": "over 30 minutes",
      "any": "any length"
    };

    return `# Find Best Recent Videos: ${topic}

## Search Criteria
- **Topic**: ${topic}
- **Recency**: ${recencyMap[recency] || recency}
- **Duration Preference**: ${durationMap[minDuration] || minDuration}
- **Content Type**: ${contentType}

## Instructions for AI

### Step 1: Search with Quality Filters
Use \`search_youtube\` with these queries (run multiple searches):
1. "${topic} tutorial 2024" or "${topic} tutorial 2025"
2. "${topic} crash course" (if crash-course type)
3. "${topic} explained" (for conceptual content)
4. "${topic} full course" (if long duration preferred)

### Step 2: Analyze Results
For each video found, use \`analyze_video\` to check:
- View count (higher = more trusted)
- Like ratio (quality signal)
- Comment sentiment (real user feedback)
- Channel credibility

### Step 3: Filter by Criteria
${contentType !== "any" ? `- Prioritize "${contentType}" style content` : ""}
${minDuration !== "any" ? `- Filter for videos ${durationMap[minDuration]}` : ""}
- Prioritize videos with high engagement rates
- Check if content is actually recent (not just re-uploaded)

## Expected Output

### 🏆 Top 5 Best Recent Videos on ${topic}

| Rank | Video | Channel | Duration | Views | Why It's Good |
|------|-------|---------|----------|-------|---------------|
| 1 | [Title] | [Channel] | Xm | Xk | [Quality reason] |
| 2 | ... | ... | ... | ... | ... |

### 📊 Quick Stats
- Total quality videos found: X
- Best for beginners: [Video]
- Best for experienced: [Video]
- Most comprehensive: [Video]

### 🎯 My Top Pick
**[Video Title]** by [Channel]
- Why: [Explanation]
- Best for: [Who should watch]
- Watch time: X minutes

### ⚠️ Videos to Avoid
- [Any outdated or low-quality results found]`;
  }

  _buildLearnInOneHourPrompt(args) {
    const topic = args.topic || "programming concept";
    const priorKnowledge = args.prior_knowledge || "basic programming";
    const goal = args.goal || "understand-basics";

    return `# Learn ${topic} in 1 Hour

## Learning Profile
- **Topic**: ${topic}
- **Prior Knowledge**: ${priorKnowledge}
- **Goal**: ${goal}

## Instructions for AI

### Step 1: Find Efficient Content
Use \`search_youtube\` for:
1. "${topic} in 30 minutes" or "${topic} quick tutorial"
2. "${topic} crash course"
3. "${topic} for beginners explained"

### Step 2: Build 60-Minute Curriculum
Allocate time wisely:
- **0-5 min**: Overview/intro (skip if possible)
- **5-40 min**: Core concepts (main video)
- **40-55 min**: Practical example or exercise
- **55-60 min**: Summary/cheat sheet

### Step 3: Verify Quality
Use \`analyze_video\` on top candidates to ensure quality.

## Expected Output

### ⏱️ Your 1-Hour Learning Plan: ${topic}

#### Video Sequence (Total: ~55-60 min)

**Video 1: Foundation (15-20 min)**
- Title: [Video]
- What you'll learn: [Key concepts]
- Watch at: 1.25x speed if comfortable

**Video 2: Core Concepts (20-25 min)**
- Title: [Video]  
- What you'll learn: [Main skills]
- Key timestamps to focus on: [X:XX, Y:YY]

**Video 3: Practical Application (10-15 min)**
- Title: [Video]
- What you'll build/do: [Outcome]

#### 🎯 After 1 Hour You Will:
${goal === "understand-basics" ? "- Understand the fundamentals of " + topic : ""}
${goal === "build-something" ? "- Have built a basic working example" : ""}
${goal === "prepare-interview" ? "- Be ready to discuss " + topic + " in an interview" : ""}
- [Specific skill 1]
- [Specific skill 2]
- [Specific skill 3]

#### 📝 Quick Reference Card
Key terms and concepts to remember:
1. [Term 1]: [Brief definition]
2. [Term 2]: [Brief definition]
3. [Term 3]: [Brief definition]

#### ⏭️ If You Have More Time
- Deep dive video: [Recommendation]
- Practice project: [Suggestion]`;
  }

  _buildLearnBeforeTomorrowPrompt(args) {
    const topic = args.topic || "programming topic";
    const hours = args.hours_available || "3";
    const purpose = args.purpose || "general";

    const purposeContext = {
      "exam": "Focus on theory, definitions, and common exam questions",
      "interview": "Focus on practical explanations and common interview scenarios",
      "presentation": "Focus on high-level concepts you can explain confidently",
      "work-task": "Focus on practical implementation and quick wins",
      "meeting": "Focus on key talking points and terminology"
    };

    return `# 🚨 Emergency Learning: ${topic}

## Situation
- **Topic to Learn**: ${topic}
- **Time Available**: ${hours} hours
- **Purpose**: ${purpose}
- **Deadline**: Tomorrow!

## Instructions for AI

### Step 1: Find Crash Course Content
Use \`search_youtube\` for:
1. "${topic} crash course"
2. "${topic} in ${hours} hours" or "${topic} quick guide"
3. "${topic} everything you need to know"
4. "${topic} for ${purpose}" (if specific purpose)

### Step 2: Prioritize Ruthlessly
- NO long intros - find videos that get to the point
- Focus on 80/20: What 20% gives 80% understanding?
- ${purposeContext[purpose] || "Focus on practical understanding"}

### Step 3: Create Time-Blocked Plan
Break ${hours} hours into focused blocks with breaks.

## Expected Output

### 🚨 ${hours}-Hour Emergency Plan: ${topic}

#### Time Breakdown

${parseInt(hours) >= 3 ? `
**Hour 1: Foundations**
- Video: [Fastest intro to ${topic}]
- Duration: ~45 min
- 15 min break / notes review
` : ""}

**${parseInt(hours) >= 3 ? "Hour 2-3" : "Hours 1-" + hours}: Core Learning**
- Main Video: [Best crash course]
- Duration: ~${Math.floor(parseInt(hours) * 0.7 * 60)} min
- Focus on: [Key sections]
- Skip: [What's not essential for ${purpose}]

**Final 30 min: Review & Practice**
- Quick recap video or summary
- Self-test questions
- Write down key points in your own words

#### 🎯 Minimum Viable Knowledge for ${purpose}

**Must Know (Non-negotiable):**
1. [Concept 1]
2. [Concept 2]
3. [Concept 3]

**Good to Know (If time permits):**
1. [Extra concept 1]
2. [Extra concept 2]

**Can Skip for Now:**
1. [Advanced topic to learn later]

#### 💬 Key Phrases/Terms for ${purpose}
- "[Important term]": [One-line explanation]
- "[Important term]": [One-line explanation]
- "[Important term]": [One-line explanation]

#### 📋 Cheat Sheet (Print This!)
[Condensed reference for tomorrow]

#### ☕ Stay Sharp Tips
- Take 5-min breaks every 25 min
- Stay hydrated
- No multi-tasking - full focus
- Teach concepts out loud to yourself`;
  }

  _buildWeekendDeepDivePrompt(args) {
    const topic = args.topic || "programming topic";
    const hours = args.total_hours || "8";
    const includeProject = args.include_project !== "no";

    return `# Weekend Deep Dive: ${topic}

## Weekend Plan
- **Topic**: ${topic}
- **Total Hours**: ${hours} (e.g., 4 hours Saturday + 4 hours Sunday)
- **Include Project**: ${includeProject ? "Yes" : "No"}

## Instructions for AI

### Step 1: Find Comprehensive Content
Use \`search_youtube\` for:
1. "${topic} full course"
2. "${topic} complete guide"
3. "${topic} beginner to advanced"
${includeProject ? `4. "${topic} project tutorial"` : ""}

### Step 2: Structure Weekend
- Day 1: Theory + fundamentals
- Day 2: Practice + ${includeProject ? "build project" : "exercises"}

### Step 3: Find Supporting Resources
Use \`analyze_video\` to find best-structured content.

## Expected Output

### 🗓️ Weekend Mastery Plan: ${topic}

---

## Saturday (${Math.floor(parseInt(hours) / 2)} hours)

### Morning Session (${Math.floor(parseInt(hours) / 4)} hours)
**Theme**: Foundations & Core Concepts

| Time | Activity | Resource |
|------|----------|----------|
| 0:00-0:30 | Overview & Setup | [Video: Quick intro] |
| 0:30-2:00 | Core Concepts Part 1 | [Main tutorial video] |
| 2:00-2:15 | Break | ☕ |
| 2:15-${Math.floor(parseInt(hours) / 4)}:00 | Core Concepts Part 2 | [Continue or next video] |

### Afternoon Session
**Theme**: Deeper Understanding

| Time | Activity | Resource |
|------|----------|----------|
| ... | Intermediate concepts | [Video] |
| ... | Practice exercises | Hands-on |

**End of Day 1 Checkpoint:**
- [ ] Understand [concept 1]
- [ ] Understand [concept 2]
- [ ] Completed [exercise]

---

## Sunday (${Math.floor(parseInt(hours) / 2)} hours)

${includeProject ? `
### Project Day! 🚀
**Build**: [Specific project related to ${topic}]

| Time | Milestone |
|------|-----------|
| 0:00-0:30 | Project setup |
| 0:30-2:00 | Core features |
| 2:00-3:00 | Styling/polish |
| 3:00-4:00 | Debug & refine |

**Project Tutorial**: [Code-along video recommendation]
` : `
### Practice & Solidify
**Theme**: Apply what you learned

| Time | Activity |
|------|----------|
| ... | Advanced topics |
| ... | Practice problems |
| ... | Build small examples |
`}

---

### 🏆 By Sunday Night You Will:
1. [Skill/knowledge 1]
2. [Skill/knowledge 2]
3. [Skill/knowledge 3]
${includeProject ? "4. Have a working project to show" : ""}

### 📚 Recommended Video Playlist
1. [Video 1] - Foundation (X hours)
2. [Video 2] - Intermediate (X hours)
3. [Video 3] - ${includeProject ? "Project" : "Advanced"} (X hours)

### 📝 Notes Template
Use this structure for your notes:
- **Concept**: 
- **Why it matters**: 
- **Example**: 
- **Common mistakes**:`;
  }

  _buildDailyMicroLearningPrompt(args) {
    const topic = args.topic || "programming";
    const minutes = args.daily_minutes || "20";
    const days = args.days || "7";

    return `# Daily Micro-Learning: ${topic}

## Plan Parameters
- **Topic**: ${topic}
- **Daily Time**: ${minutes} minutes
- **Duration**: ${days} days
- **Total Learning Time**: ${parseInt(minutes) * parseInt(days)} minutes (~${Math.round(parseInt(minutes) * parseInt(days) / 60)} hours)

## Instructions for AI

### Step 1: Find Bite-Sized Content
Use \`search_youtube\` for:
1. "${topic} in ${minutes} minutes"
2. "${topic} short tutorial"
3. "${topic} daily practice"
4. "${topic} tips and tricks"

### Step 2: Chunk the Learning
Break ${topic} into ${days} digestible pieces, each ~${minutes} min.

### Step 3: Build Progressive Curriculum
Each day should build on the previous.

## Expected Output

### 📅 ${days}-Day Micro-Learning Plan: ${topic}

**Commitment**: ${minutes} minutes/day
**Best Time**: [Morning/Lunch/Evening - pick consistent time]

---

| Day | Focus | Video (~${minutes} min) | Mini-Goal |
|-----|-------|-------------------------|-----------|
| 1 | Intro/Why | [Video] | Understand why ${topic} matters |
| 2 | Basics Part 1 | [Video] | [Specific skill] |
| 3 | Basics Part 2 | [Video] | [Specific skill] |
| 4 | First Practice | [Video] | Try it yourself |
| 5 | Common Patterns | [Video] | [Specific skill] |
| 6 | Tips & Tricks | [Video] | Level up |
| 7 | Review + Quiz | [Video] | Solidify knowledge |

---

### Daily Routine Template

\`\`\`
⏰ [Your chosen time]

1. Quick recall (1 min)
   - What did I learn yesterday?

2. Watch video (${parseInt(minutes) - 4} min)
   - Focus mode, no distractions
   - Pause to try things

3. Quick note (2 min)
   - One key takeaway
   - One question/confusion

4. Tomorrow preview (1 min)
   - Glance at next day's topic
\`\`\`

### 📊 Progress Tracker

Day 1: [ ] Day 2: [ ] Day 3: [ ] Day 4: [ ]
Day 5: [ ] Day 6: [ ] Day 7: [ ]

### 🎯 By Day ${days} You Will:
- Understand fundamentals of ${topic}
- Have practiced [specific skill]
- Built habit of consistent learning

### 💡 Tips for Success
- Same time every day (builds habit)
- No skipping - even 10 min is better than 0
- Review previous day before starting new content
- Weekend: Optional deeper dive on weak areas`;
  }

  _buildWhatsNewInPrompt(args) {
    const tech = args.technology || "technology";
    const version = args.version || "";
    const focus = args.focus || "all";

    const searchTerm = version ? `${tech} ${version}` : `${tech} 2024 2025`;

    return `# What's New in ${tech}${version ? " " + version : ""}

## Research Parameters
- **Technology**: ${tech}
- **Version**: ${version || "Latest"}
- **Focus**: ${focus}

## Instructions for AI

### Step 1: Find Update Content
Use \`search_youtube\` for:
1. "${searchTerm} new features"
2. "${searchTerm} what's new"
3. "${searchTerm} release" or "${searchTerm} update"
${focus === "breaking-changes" ? `4. "${searchTerm} breaking changes"` : ""}
${focus === "migration-guide" ? `4. "${searchTerm} migration guide"` : ""}

### Step 2: Find Official/Trusted Sources
Prioritize:
- Official channel content
- Well-known educators
- Recent uploads (last 3-6 months)

### Step 3: Summarize Changes
Extract key information from video descriptions and content.

## Expected Output

### 🆕 What's New in ${tech}${version ? " " + version : ""} 

#### 📅 Latest Updates
- Release Date: [If known]
- Current Version: [Version number]

---

### 🌟 New Features

| Feature | What It Does | Video Explanation |
|---------|--------------|-------------------|
| [Feature 1] | [Brief description] | [Video link] |
| [Feature 2] | [Brief description] | [Video link] |
| [Feature 3] | [Brief description] | [Video link] |

${focus === "breaking-changes" || focus === "all" ? `
### ⚠️ Breaking Changes
| Change | Impact | Migration |
|--------|--------|-----------|
| [Change 1] | [What breaks] | [How to fix] |
` : ""}

${focus === "migration-guide" || focus === "all" ? `
### 🔄 Migration Guide
**From Previous Version:**
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Migration Video**: [Best tutorial for upgrading]
` : ""}

### 📺 Best Videos to Watch

**Quick Overview (5-15 min)**
- [Video]: [Why it's good]

**Deep Dive (30+ min)**
- [Video]: [Covers everything]

**Hands-On Tutorial**
- [Video]: [Shows new features in action]

### 🤔 Should You Upgrade?

**Upgrade If:**
- [Reason 1]
- [Reason 2]

**Wait If:**
- [Reason 1]
- [Reason 2]

### 📚 Additional Resources
- Official docs: [Link if mentioned]
- Changelog: [Link if mentioned]`;
  }

  _buildExplainLikeImFivePrompt(args) {
    const concept = args.concept || "programming concept";
    const context = args.context || "";

    return `# Explain Like I'm Five: ${concept}

## Request
- **Concept**: ${concept}
- **Context**: ${context || "General understanding"}

## Instructions for AI

### Step 1: Find Beginner-Friendly Content
Use \`search_youtube\` for:
1. "${concept} explained simply"
2. "${concept} for beginners"
3. "${concept} in 5 minutes"
4. "what is ${concept}"
5. "${concept} analogy" or "${concept} explained with examples"

### Step 2: Filter for Clarity
Look for videos that:
- Use analogies and real-world examples
- Have animated explanations
- Avoid jargon
- Have high like ratios (indicates clarity)

### Step 3: Build Understanding Ladder
Start simple, then add complexity gradually.

## Expected Output

### 🧒 Simple Explanation: ${concept}

#### The 5-Year-Old Version
"${concept} is like [simple analogy]..."

[2-3 sentence explanation using everyday concepts]

---

#### The 10-Year-Old Version
[Slightly more technical but still accessible explanation]

**Real-world example**: [Concrete example]

---

#### The Proper Definition
[Actual technical definition, but explained clearly]

---

### 📺 Best Explainer Videos

**Simplest Explanation (Start Here)**
- Video: [Title]
- Why: Uses great analogies, no jargon
- Duration: X min

**Visual/Animated Explanation**
- Video: [Title]  
- Why: Shows concepts visually
- Duration: X min

**With Practical Example**
- Video: [Title]
- Why: Shows ${concept} in action
- Duration: X min

---

### 🎯 Key Analogies to Remember

| Concept Part | Analogy |
|--------------|---------|
| [Part 1] | "It's like [analogy]" |
| [Part 2] | "Think of it as [analogy]" |

---

### ✅ You Understand ${concept} When You Can:
1. Explain it to someone else simply
2. Give a real-world example
3. Identify when to use it
${context ? `4. Apply it to: ${context}` : ""}

---

### 🔗 Related Concepts (Learn Next)
- [Related concept 1]: [One line why]
- [Related concept 2]: [One line why]`;
  }

  _buildCodeAlongProjectPrompt(args) {
    const projectType = args.project_type || "web app";
    const techStack = args.tech_stack || "";
    const maxDuration = args.max_duration || "4";

    return `# Code-Along Project: ${projectType}

## Project Parameters
- **Project Type**: ${projectType}
- **Tech Stack**: ${techStack || "Any/Recommend"}
- **Max Video Duration**: ${maxDuration} hours

## Instructions for AI

### Step 1: Find Build Tutorials
Use \`search_youtube\` for:
1. "build ${projectType} tutorial"
2. "${projectType} from scratch"
3. "${projectType} full project"
${techStack ? `4. "${projectType} ${techStack}"` : ""}
5. "${projectType} code along"

### Step 2: Quality Checks
Use \`analyze_video\` to verify:
- Complete project (not just started)
- Good code quality in comments
- Recent upload (modern practices)
- Positive feedback

### Step 3: Evaluate Completeness
Check if tutorial covers:
- Setup from scratch
- Core features
- Styling/UI
- (Bonus) Deployment

## Expected Output

### 🛠️ Build a ${projectType}

#### Top Code-Along Tutorials

**🥇 Best Overall**
- **Video**: [Title]
- **Channel**: [Channel name]
- **Duration**: X hours
- **Tech Stack**: [Technologies used]
- **What You'll Build**: [Final product description]
- **Includes**: Setup ✓ | Core Features ✓ | Styling ✓ | Deploy ✓/✗

**🥈 Runner Up**
- **Video**: [Title]
- **Why it's good**: [Reason]
- **Duration**: X hours

**🥉 Honorable Mention**
- **Video**: [Title]
- **Best for**: [Specific use case]

---

### 📋 Project Breakdown

**What You'll Learn:**
1. [Skill 1]
2. [Skill 2]
3. [Skill 3]

**Features You'll Build:**
- [ ] [Feature 1]
- [ ] [Feature 2]
- [ ] [Feature 3]
- [ ] [Feature 4]

---

### ⏱️ Time Investment

| Phase | Duration | What You'll Do |
|-------|----------|----------------|
| Setup | ~30 min | Install tools, create project |
| Core | ~${Math.floor(parseInt(maxDuration) * 0.5)} hrs | Build main features |
| UI | ~${Math.floor(parseInt(maxDuration) * 0.25)} hrs | Style and polish |
| Finish | ~${Math.floor(parseInt(maxDuration) * 0.25)} hrs | Debug, test, deploy |

---

### 🎯 Prerequisites
Before starting, you should know:
- [Prerequisite 1]
- [Prerequisite 2]

**Don't know these?** Watch these first:
- [Prerequisite video 1]
- [Prerequisite video 2]

---

### 💡 Tips for Following Along
1. **Don't just watch** - Code along actively
2. **Pause frequently** - Make sure your code works
3. **Take notes** - Document what you learn
4. **Customize** - Add your own features after
5. **Debug yourself first** - Don't skip ahead when stuck

---

### 🚀 After Completing This Project
You can:
- Add it to your portfolio
- Extend with features: [Suggestion 1], [Suggestion 2]
- Apply same patterns to: [Related project ideas]`;
  }
}
