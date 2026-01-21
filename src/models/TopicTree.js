/**
 * Model: Topic Tree
 * Defines learning path structures for different skills
 */

export class TopicTree {
  static trees = {
    "flutter developer": {
      beginner: [
        { 
          week: 1, 
          title: "Dart Fundamentals",
          topics: ["Dart basics", "Dart programming tutorial", "Dart variables and types"] 
        },
        { 
          week: 2, 
          title: "Flutter Setup & First App",
          topics: ["Flutter installation", "Flutter first app", "Flutter project structure"] 
        },
        { 
          week: 3, 
          title: "Widgets & Layouts",
          topics: ["Flutter widgets", "Flutter layouts", "Flutter StatelessWidget"] 
        },
        { 
          week: 4, 
          title: "State Management Basics",
          topics: ["Flutter state management basics", "Flutter setState", "Flutter StatefulWidget"] 
        },
        { 
          week: 5, 
          title: "Navigation & Routing",
          topics: ["Flutter navigation", "Flutter routing", "Flutter Navigator"] 
        },
        { 
          week: 6, 
          title: "API Integration",
          topics: ["Flutter API integration", "Flutter HTTP requests", "Flutter REST API"] 
        },
      ],
      intermediate: [
        { 
          week: 1, 
          title: "Advanced State Management",
          topics: ["Flutter Provider", "Flutter state management", "Flutter GetX"] 
        },
        { 
          week: 2, 
          title: "Modern State Solutions",
          topics: ["Flutter Riverpod", "Flutter BLoC", "Flutter Cubit"] 
        },
        { 
          week: 3, 
          title: "Animations & Custom UI",
          topics: ["Flutter animations", "Flutter custom widgets", "Flutter CustomPainter"] 
        },
        { 
          week: 4, 
          title: "Firebase Integration",
          topics: ["Flutter Firebase", "Flutter authentication", "Flutter Firestore"] 
        },
        { 
          week: 5, 
          title: "Local Storage",
          topics: ["Flutter database", "Flutter SQLite", "Flutter Hive"] 
        },
        { 
          week: 6, 
          title: "Testing & Deployment",
          topics: ["Flutter testing", "Flutter deployment", "Flutter CI/CD"] 
        },
      ],
    },
    
    "mern stack": {
      beginner: [
        { 
          week: 1, 
          title: "MongoDB Fundamentals",
          topics: ["MongoDB basics", "NoSQL database tutorial", "MongoDB CRUD operations"] 
        },
        { 
          week: 2, 
          title: "Express & Node.js",
          topics: ["Express.js tutorial", "Node.js REST API", "Express middleware"] 
        },
        { 
          week: 3, 
          title: "React Basics",
          topics: ["React basics", "React components tutorial", "React JSX"] 
        },
        { 
          week: 4, 
          title: "React Hooks & State",
          topics: ["React hooks", "React state management", "React useState useEffect"] 
        },
        { 
          week: 5, 
          title: "Full Stack Integration",
          topics: ["MERN stack integration", "Full stack tutorial", "Connect React to Express"] 
        },
        { 
          week: 6, 
          title: "Auth & Deployment",
          topics: ["MERN authentication", "MERN deployment", "JWT authentication"] 
        },
      ],
      intermediate: [
        { 
          week: 1, 
          title: "Advanced MongoDB",
          topics: ["MongoDB aggregation", "MongoDB indexing", "MongoDB performance"] 
        },
        { 
          week: 2, 
          title: "Express Advanced Patterns",
          topics: ["Express authentication", "Express validation", "Express error handling"] 
        },
        { 
          week: 3, 
          title: "React Advanced Concepts",
          topics: ["React Context API", "React Redux", "React performance optimization"] 
        },
        { 
          week: 4, 
          title: "Real-time Features",
          topics: ["Socket.io MERN", "Real-time chat app", "WebSockets Node.js"] 
        },
        { 
          week: 5, 
          title: "Testing & Security",
          topics: ["MERN testing", "Node.js security", "React testing library"] 
        },
        { 
          week: 6, 
          title: "Production & Scaling",
          topics: ["MERN production deployment", "Docker MERN", "AWS deployment"] 
        },
      ],
    },
    
    "data structures and algorithms": {
      beginner: [
        { 
          week: 1, 
          title: "Arrays & Strings",
          topics: ["Arrays DSA", "Strings algorithms", "Two pointer technique"] 
        },
        { 
          week: 2, 
          title: "Linked Lists & Stacks",
          topics: ["Linked list tutorial", "Stacks and queues", "Queue implementation"] 
        },
        { 
          week: 3, 
          title: "Trees Fundamentals",
          topics: ["Binary trees", "Tree traversal", "Binary search tree"] 
        },
        { 
          week: 4, 
          title: "Sorting & Searching",
          topics: ["Sorting algorithms", "Searching algorithms", "Binary search"] 
        },
        { 
          week: 5, 
          title: "Recursion & DP Intro",
          topics: ["Recursion tutorial", "Dynamic programming basics", "Memoization"] 
        },
        { 
          week: 6, 
          title: "Graphs Basics",
          topics: ["Graph algorithms", "BFS DFS tutorial", "Graph representation"] 
        },
      ],
      intermediate: [
        { 
          week: 1, 
          title: "Advanced Trees",
          topics: ["AVL trees", "Red-Black trees", "Segment trees"] 
        },
        { 
          week: 2, 
          title: "Heaps & Priority Queues",
          topics: ["Heap data structure", "Priority queue", "Heap sort"] 
        },
        { 
          week: 3, 
          title: "Dynamic Programming",
          topics: ["Dynamic programming patterns", "DP optimization", "Knapsack problem"] 
        },
        { 
          week: 4, 
          title: "Graph Algorithms",
          topics: ["Dijkstra algorithm", "Bellman Ford", "Floyd Warshall"] 
        },
        { 
          week: 5, 
          title: "Advanced Techniques",
          topics: ["Greedy algorithms", "Backtracking", "Bit manipulation"] 
        },
        { 
          week: 6, 
          title: "System Design Basics",
          topics: ["System design tutorial", "Design patterns", "Algorithm optimization"] 
        },
      ],
    },
  };

  static getTree(goal, level) {
    const normalizedGoal = goal.toLowerCase().trim();
    const normalizedLevel = level.toLowerCase().trim();
    return this.trees[normalizedGoal]?.[normalizedLevel] || null;
  }

  static getAvailablePaths() {
    return Object.keys(this.trees);
  }

  static getAvailableLevels(goal) {
    const normalizedGoal = goal.toLowerCase().trim();
    return this.trees[normalizedGoal] ? Object.keys(this.trees[normalizedGoal]) : [];
  }
}
