// ==================== USER & PROFILE ====================
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  degree: string;
  graduationYear: number;
  targetRole: string;
  targetCompanies: string[];
  createdAt: Date;
  updatedAt: Date;
}

// ==================== READINESS TRACKING ====================
export interface ReadinessMetrics {
  overall: number; // 0-100
  coding: number;
  aptitude: number;
  technical: number;
  softSkills: number;
  resume: number;
  lastUpdated: Date;
}

export interface WeakArea {
  category: 'coding' | 'aptitude' | 'technical' | 'softSkills' | 'resume';
  topic: string;
  currentScore: number;
  targetScore: number;
  priority: 'high' | 'medium' | 'low';
  recommendations: string[];
}

// ==================== CODING PRACTICE ====================
export interface CodingProblem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topics: string[];
  companies: string[];
  description: string;
  examples: {
    input: string;
    output: string;
    explanation?: string;
  }[];
  constraints: string[];
  solved: boolean;
  attempts: number;
  lastAttempted?: Date;
  timeTaken?: number; // in seconds
  notes?: string;
}

export interface CodingProgress {
  totalSolved: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  topicWiseProgress: Record<string, number>;
  streak: number;
  lastPracticeDate?: Date;
  averageTimePerProblem: number;
}

// ==================== APTITUDE ====================
export interface AptitudeQuestion {
  id: string;
  category: 'quantitative' | 'logical' | 'verbal' | 'data-interpretation';
  topic: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  timeLimit: number; // in seconds
}

export interface AptitudeTest {
  id: string;
  name: string;
  category: AptitudeQuestion['category'];
  questions: AptitudeQuestion[];
  duration: number; // in minutes
  totalMarks: number;
  passingMarks: number;
}

export interface AptitudeResult {
  testId: string;
  score: number;
  percentage: number;
  totalQuestions: number;
  correctAnswers: number;
  timeTaken: number;
  categoryWiseScore: Record<string, number>;
  attemptedDate: Date;
  passed: boolean;
}

// ==================== MOCK INTERVIEW ====================
export interface MockInterview {
  id: string;
  companyName: string;
  rounds: InterviewRound[];
  overallScore: number;
  feedback: string;
  attemptedDate: Date;
  passed: boolean;
}

export interface InterviewRound {
  id: string;
  type: 'aptitude' | 'coding' | 'technical' | 'hr' | 'group-discussion';
  name: string;
  duration: number;
  questions: Question[];
  score: number;
  feedback: string;
  completed: boolean;
}

export interface Question {
  id: string;
  question: string;
  type: 'mcq' | 'coding' | 'subjective';
  options?: string[];
  correctAnswer?: number | string;
  explanation?: string;
  userAnswer?: number | string;
  isCorrect?: boolean;
  timeSpent?: number;
}

// ==================== RESUME ====================
export interface Resume {
  id: string;
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedin?: string;
    github?: string;
    portfolio?: string;
  };
  summary: string;
  education: Education[];
  experience: Experience[];
  projects: Project[];
  skills: {
    technical: string[];
    softSkills: string[];
  };
  certifications: Certification[];
  achievements: string[];
  atsScore: number; // 0-100
  lastUpdated: Date;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  gpa?: number;
  relevant_courses?: string[];
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  responsibilities: string[];
  achievements: string[];
  technologies?: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  role: string;
  startDate: string;
  endDate?: string;
  link?: string;
  highlights: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  link?: string;
}

// ==================== ANALYTICS & INSIGHTS ====================
export interface AnalyticsDashboard {
  readinessScore: ReadinessMetrics;
  progressOverTime: ProgressDataPoint[];
  weakAreas: WeakArea[];
  strengths: string[];
  recommendations: Recommendation[];
  upcomingMilestones: Milestone[];
  comparisonWithPeers?: PeerComparison;
}

export interface ProgressDataPoint {
  date: Date;
  codingScore: number;
  aptitudeScore: number;
  technicalScore: number;
  overallScore: number;
}

export interface Recommendation {
  id: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionItems: string[];
  estimatedTime: string; // e.g., "2 hours", "1 week"
  resources?: Resource[];
}

export interface Resource {
  title: string;
  type: 'article' | 'video' | 'course' | 'book' | 'practice';
  link: string;
  duration?: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  deadline: Date;
  completed: boolean;
  category: string;
}

export interface PeerComparison {
  yourRank: number;
  totalUsers: number;
  percentile: number;
  averageScore: number;
  topScore: number;
}

// ==================== STUDY PLAN ====================
export interface StudyPlan {
  id: string;
  name: string;
  startDate: Date;
  targetDate: Date;
  targetCompanies: string[];
  weeklySchedule: WeeklySchedule[];
  dailyGoals: DailyGoal[];
  completed: boolean;
}

export interface WeeklySchedule {
  week: number;
  focus: string[];
  codingProblems: number;
  aptitudeTests: number;
  mockInterviews: number;
  topics: string[];
}

export interface DailyGoal {
  date: Date;
  tasks: Task[];
  completed: boolean;
  notes?: string;
}

export interface Task {
  id: string;
  title: string;
  category: 'coding' | 'aptitude' | 'technical' | 'resume' | 'soft-skills';
  estimatedTime: number; // in minutes
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
}

// ==================== NOTIFICATION & REMINDERS ====================
export interface Notification {
  id: string;
  type: 'reminder' | 'achievement' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionLink?: string;
}

// ==================== SETTINGS ====================
export interface AppSettings {
  notifications: {
    dailyReminders: boolean;
    weeklyReports: boolean;
    achievementAlerts: boolean;
  };
  goals: {
    dailyCodingProblems: number;
    weeklyMockInterviews: number;
    targetPlacementDate: Date;
  };
  privacy: {
    shareProgress: boolean;
    anonymousMode: boolean;
  };
}


export interface CodingProblem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topics: string[];
  companies: string[];
  description: string;
  examples: {
    input: string;
    output: string;
    explanation?: string;
  }[];
  constraints: string[];
  solved: boolean;
  attempts: number;
  lastAttempted?: Date;
  timeTaken?: number;
  notes?: string;
}
