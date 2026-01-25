/**
 * Model: Topic Tree
 * Dynamic learning path system - supports ANY topic
 * 
 * The system now generates paths dynamically using AI + YouTube search.
 * No more static hardcoded paths!
 */

export class TopicTree {
  // Popular/suggested paths for quick reference (not limitations)
  static suggestedPaths = [
    "Web Development",
    "Mobile Development", 
    "Machine Learning",
    "Data Science",
    "DevOps",
    "Cloud Computing",
    "Cybersecurity",
    "Game Development",
    "Blockchain",
    "UI/UX Design"
  ];

  // Popular technologies for each category
  static popularTechnologies = {
    "Web Development": ["React", "Vue", "Angular", "Next.js", "Node.js", "TypeScript"],
    "Mobile Development": ["Flutter", "React Native", "Swift", "Kotlin", "iOS", "Android"],
    "Machine Learning": ["Python ML", "TensorFlow", "PyTorch", "Scikit-learn", "Deep Learning"],
    "Data Science": ["Python", "Pandas", "NumPy", "SQL", "Data Visualization", "Statistics"],
    "DevOps": ["Docker", "Kubernetes", "CI/CD", "Jenkins", "Terraform", "AWS DevOps"],
    "Cloud Computing": ["AWS", "Azure", "Google Cloud", "Serverless", "Cloud Architecture"],
    "Cybersecurity": ["Ethical Hacking", "Network Security", "Penetration Testing", "Security+"],
    "Game Development": ["Unity", "Unreal Engine", "Godot", "Game Design", "C# Games"],
    "Blockchain": ["Solidity", "Web3", "Smart Contracts", "Ethereum", "DeFi"],
    "UI/UX Design": ["Figma", "Adobe XD", "UI Design", "UX Research", "Prototyping"]
  };

  /**
   * Get suggested learning paths (for UI hints, not limitations)
   */
  static getAvailablePaths() {
    return this.suggestedPaths;
  }

  /**
   * Get popular technologies for a category
   */
  static getTechnologiesFor(category) {
    const normalized = Object.keys(this.popularTechnologies).find(
      k => k.toLowerCase() === category.toLowerCase()
    );
    return normalized ? this.popularTechnologies[normalized] : [];
  }

  /**
   * Get all popular technologies flattened
   */
  static getAllPopularTechnologies() {
    return Object.values(this.popularTechnologies).flat();
  }

  /**
   * Get suggested topics for a given input (fuzzy match)
   */
  static getSuggestions(input) {
    const normalized = input.toLowerCase().trim();
    const allTopics = [...this.suggestedPaths, ...this.getAllPopularTechnologies()];
    
    return allTopics.filter(topic => 
      topic.toLowerCase().includes(normalized) ||
      normalized.includes(topic.toLowerCase())
    );
  }

  /**
   * Check if a topic is in our suggestions (for quick matching)
   */
  static isKnownTopic(topic) {
    const normalized = topic.toLowerCase().trim();
    const allTopics = [...this.suggestedPaths, ...this.getAllPopularTechnologies()];
    
    return allTopics.some(t => 
      t.toLowerCase() === normalized ||
      t.toLowerCase().includes(normalized) ||
      normalized.includes(t.toLowerCase())
    );
  }

  /**
   * Legacy method - returns null to trigger dynamic generation
   */
  static getTree(goal, level) {
    // Always return null - paths are now generated dynamically
    return null;
  }

  /**
   * Available levels for learning
   */
  static getAvailableLevels(goal) {
    // All topics support all levels now (dynamic generation)
    return ["beginner", "intermediate", "advanced"];
  }
}
