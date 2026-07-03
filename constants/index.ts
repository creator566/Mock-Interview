

// ==================== THEME COLORS ====================
export const Colors = {
  primary: '#3B82F6',
  primaryDark: '#2563EB',
  primaryLight: '#60A5FA',
  
  secondary: '#8B5CF6',
  secondaryDark: '#7C3AED',
  secondaryLight: '#A78BFA',
  
  success: '#10B981',
  successLight: '#34D399',
  warning: '#F59E0B',
  error: '#EF4444',
  
  background: {
    primary: '#0F172A',
    secondary: '#1E293B',
    tertiary: '#334155',
  },
  
  text: {
    primary: '#FFFFFF',
    secondary: '#94A3B8',
    tertiary: '#64748B',
    dark: '#1E293B',
  },
  
  border: {
    light: 'rgba(255, 255, 255, 0.1)',
    medium: 'rgba(255, 255, 255, 0.2)',
    dark: 'rgba(255, 255, 255, 0.3)',
  },
  
  overlay: {
    light: 'rgba(255, 255, 255, 0.05)',
    medium: 'rgba(255, 255, 255, 0.1)',
    dark: 'rgba(0, 0, 0, 0.5)',
  },
};

// ==================== GRADIENTS ====================
export const Gradients = {
  primary: ['#0F172A', '#1E293B', '#334155'],
  blue: ['#3B82F6', '#2563EB'],
  purple: ['#8B5CF6', '#7C3AED'],
  green: ['#10B981', '#059669'],
  orange: ['#F59E0B', '#D97706'],
};

// ==================== SPACING ====================
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// ==================== BORDER RADIUS ====================
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  round: 999,
};

// ==================== FONT SIZES ====================
export const FontSizes = {
  xs: 10,
  sm: 12,
  md: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  giant: 48,
};

// ==================== FONT WEIGHTS ====================
export const FontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
};

// ==================== SKILL CATEGORIES ====================
export const SKILL_CATEGORIES = {
  CODING: {
    id: 'coding',
    name: 'Coding',
    icon: '💻',
    topics: [
      'Data Structures',
      'Algorithms',
      'Dynamic Programming',
      'Graphs',
      'Trees',
      'Arrays',
      'Strings',
      'Linked Lists',
      'Sorting & Searching',
      'Recursion & Backtracking',
    ],
  },
  APTITUDE: {
    id: 'aptitude',
    name: 'Aptitude',
    icon: '🧮',
    topics: [
      'Quantitative Aptitude',
      'Logical Reasoning',
      'Verbal Ability',
      'Data Interpretation',
      'Puzzles',
      'Number Series',
      'Time & Work',
      'Probability',
      'Percentages',
      'Profit & Loss',
    ],
  },
  TECHNICAL: {
    id: 'technical',
    name: 'Technical',
    icon: '⚙️',
    topics: [
      'Operating Systems',
      'DBMS',
      'Computer Networks',
      'OOP Concepts',
      'System Design',
      'Web Development',
      'Cloud Computing',
      'DevOps',
      'Security',
      'API Design',
    ],
  },
  SOFT_SKILLS: {
    id: 'softSkills',
    name: 'Soft Skills',
    icon: '👥',
    topics: [
      'Communication',
      'Leadership',
      'Teamwork',
      'Problem Solving',
      'Time Management',
      'Adaptability',
      'Critical Thinking',
      'Conflict Resolution',
      'Presentation Skills',
      'Emotional Intelligence',
    ],
  },
  RESUME: {
    id: 'resume',
    name: 'Resume & Profile',
    icon: '📄',
    topics: [
      'ATS Optimization',
      'Content Quality',
      'Formatting',
      'Keywords',
      'Project Descriptions',
      'Skills Section',
      'LinkedIn Profile',
      'GitHub Portfolio',
      'Cover Letter',
      'Personal Branding',
    ],
  },
};

// ==================== DIFFICULTY LEVELS ====================
export const DIFFICULTY_LEVELS = {
  EASY: {
    label: 'Easy',
    color: Colors.success,
    minScore: 0,
    maxScore: 33,
  },
  MEDIUM: {
    label: 'Medium',
    color: Colors.warning,
    minScore: 34,
    maxScore: 66,
  },
  HARD: {
    label: 'Hard',
    color: Colors.error,
    minScore: 67,
    maxScore: 100,
  },
};

// ==================== READINESS LEVELS ====================
export const READINESS_LEVELS = [
  { min: 0, max: 30, label: 'Beginner', color: '#EF4444', emoji: '🌱' },
  { min: 31, max: 50, label: 'Developing', color: '#F59E0B', emoji: '📈' },
  { min: 51, max: 70, label: 'Competent', color: '#3B82F6', emoji: '💪' },
  { min: 71, max: 85, label: 'Proficient', color: '#8B5CF6', emoji: '🎯' },
  { min: 86, max: 100, label: 'Expert', color: '#10B981', emoji: '🏆' },
];

// ==================== INTERVIEW ROUNDS ====================
export const INTERVIEW_ROUNDS = [
  {
    id: 'aptitude',
    name: 'Aptitude Test',
    icon: '🧮',
    duration: 60,
    description: 'Test your quantitative, logical, and verbal abilities',
    color: Gradients.blue,
  },
  {
    id: 'coding',
    name: 'Coding Round',
    icon: '💻',
    duration: 90,
    description: 'Solve coding problems within time limits',
    color: Gradients.purple,
  },
  {
    id: 'technical',
    name: 'Technical Interview',
    icon: '⚙️',
    duration: 45,
    description: 'Deep dive into technical concepts and system design',
    color: Gradients.green,
  },
  {
    id: 'hr',
    name: 'HR Round',
    icon: '👥',
    duration: 30,
    description: 'Behavioral questions and cultural fit assessment',
    color: Gradients.orange,
  },
];

// ==================== TOP COMPANIES ====================
export const TOP_COMPANIES = [
  'Google', 'Microsoft', 'Amazon', 'Meta', 'Apple',
  'Netflix', 'Adobe', 'Salesforce', 'Oracle', 'IBM',
  'Intel', 'NVIDIA', 'Tesla', 'Uber', 'Airbnb',
  'LinkedIn', 'Twitter', 'Spotify', 'Stripe', 'Zoom',
  'Infosys', 'TCS', 'Wipro', 'Cognizant', 'Accenture',
];

// ==================== CODING TOPICS ====================
export const CODING_TOPICS = [
  'Arrays', 'Strings', 'Linked Lists', 'Stacks', 'Queues',
  'Trees', 'Graphs', 'Hashing', 'Heaps', 'Tries',
  'Dynamic Programming', 'Greedy', 'Backtracking', 'Divide and Conquer',
  'Binary Search', 'Two Pointers', 'Sliding Window', 'Bit Manipulation',
  'Math', 'Sorting', 'Recursion', 'System Design',
];

// ==================== ACHIEVEMENT BADGES ====================
export const ACHIEVEMENT_BADGES = {
  FIRST_STEP: {
    id: 'first_step',
    name: 'First Step',
    description: 'Completed your first practice session',
    icon: '🎯',
    requirement: 1,
  },
  WEEK_WARRIOR: {
    id: 'week_warrior',
    name: 'Week Warrior',
    description: 'Maintained a 7-day streak',
    icon: '🔥',
    requirement: 7,
  },
  PROBLEM_SOLVER: {
    id: 'problem_solver',
    name: 'Problem Solver',
    description: 'Solved 50 coding problems',
    icon: '💡',
    requirement: 50,
  },
  CODING_MASTER: {
    id: 'coding_master',
    name: 'Coding Master',
    description: 'Solved 100 coding problems',
    icon: '👑',
    requirement: 100,
  },
  INTERVIEW_ACE: {
    id: 'interview_ace',
    name: 'Interview Ace',
    description: 'Completed 10 mock interviews',
    icon: '🎓',
    requirement: 10,
  },
  PERFECT_SCORE: {
    id: 'perfect_score',
    name: 'Perfect Score',
    description: 'Achieved 100% in a mock test',
    icon: '⭐',
    requirement: 100,
  },
};

// ==================== NOTIFICATION TYPES ====================
export const NOTIFICATION_TYPES = {
  REMINDER: {
    type: 'reminder',
    icon: '⏰',
    color: Colors.primary,
  },
  ACHIEVEMENT: {
    type: 'achievement',
    icon: '🏆',
    color: Colors.success,
  },
  WARNING: {
    type: 'warning',
    icon: '⚠️',
    color: Colors.warning,
  },
  INFO: {
    type: 'info',
    icon: 'ℹ️',
    color: Colors.secondary,
  },
};

// ==================== TIME CONSTANTS ====================
export const TIME = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
  WEEK: 7 * 24 * 60 * 60 * 1000,
};

// ==================== STORAGE KEYS ====================
export const STORAGE_KEYS = {
  USER_PROFILE: '@placement_tracker:user_profile',
  READINESS_METRICS: '@placement_tracker:readiness_metrics',
  CODING_PROGRESS: '@placement_tracker:coding_progress',
  APTITUDE_RESULTS: '@placement_tracker:aptitude_results',
  MOCK_INTERVIEWS: '@placement_tracker:mock_interviews',
  RESUME_DATA: '@placement_tracker:resume_data',
  STUDY_PLAN: '@placement_tracker:study_plan',
  SETTINGS: '@placement_tracker:settings',
  NOTIFICATIONS: '@placement_tracker:notifications',
  CODING_PROBLEMS: '@placement_tracker:coding_problems',
  CODING_HISTORY: '@placement_tracker:coding_history'

};

// ==================== API ENDPOINTS (for future use) ====================
export const API_ENDPOINTS = {
  BASE_URL: 'https://api.placementtracker.com',
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
    LOGOUT: '/auth/logout',
  },
  USER: {
    PROFILE: '/user/profile',
    UPDATE: '/user/update',
  },
  PRACTICE: {
    CODING: '/practice/coding',
    APTITUDE: '/practice/aptitude',
    SUBMIT: '/practice/submit',
  },
  ANALYTICS: {
    DASHBOARD: '/analytics/dashboard',
    PROGRESS: '/analytics/progress',
  },
};

// ==================== MOCK DATA FLAGS ====================
export const USE_MOCK_DATA = true; // Set to false when backend is ready

// ==================== APP INFO ====================
export const APP_INFO = {
  NAME: 'PlacementPro',
  VERSION: '1.0.0',
  TAGLINE: 'Your Smart Placement Readiness Tracker',
  SUPPORT_EMAIL: 'support@placementpro.com',
  PRIVACY_URL: 'https://placementpro.com/privacy',
  TERMS_URL: 'https://placementpro.com/terms',
};
