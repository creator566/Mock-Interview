import { ReadinessMetrics, WeakArea, READINESS_LEVELS } from '../types';
import { SKILL_CATEGORIES } from '../constants';

// ==================== SCORE CALCULATIONS ====================

/**
 * Calculate overall readiness score from individual metrics
 */
export const calculateOverallReadiness = (metrics: ReadinessMetrics): number => {
  const weights = {
    coding: 0.30,
    aptitude: 0.20,
    technical: 0.25,
    softSkills: 0.15,
    resume: 0.10,
  };

  const overall =
    metrics.coding * weights.coding +
    metrics.aptitude * weights.aptitude +
    metrics.technical * weights.technical +
    metrics.softSkills * weights.softSkills +
    metrics.resume * weights.resume;

  return Math.round(overall);
};

/**
 * Get readiness level based on score
 */
export const getReadinessLevel = (score: number) => {
  const level = READINESS_LEVELS.find(
    (l) => score >= l.min && score <= l.max
  );
  return level || READINESS_LEVELS[0];
};

/**
 * Calculate percentage improvement
 */
export const calculateImprovement = (
  current: number,
  previous: number
): number => {
  if (previous === 0) return 0;
  return Math.round(((current - previous) / previous) * 100);
};

// ==================== WEAK AREA IDENTIFICATION ====================

/**
 * Identify weak areas that need improvement
 */
export const identifyWeakAreas = (
  metrics: ReadinessMetrics,
  threshold: number = 50
): WeakArea[] => {
  const weakAreas: WeakArea[] = [];

  Object.entries(metrics).forEach(([key, value]) => {
    if (key !== 'overall' && key !== 'lastUpdated' && value < threshold) {
      const category = SKILL_CATEGORIES[key.toUpperCase() as keyof typeof SKILL_CATEGORIES];
      
      if (category) {
        weakAreas.push({
          category: key as WeakArea['category'],
          topic: category.name,
          currentScore: value,
          targetScore: 70,
          priority: value < 30 ? 'high' : value < 50 ? 'medium' : 'low',
          recommendations: generateRecommendations(key, value),
        });
      }
    }
  });

  return weakAreas.sort((a, b) => a.currentScore - b.currentScore);
};

/**
 * Generate recommendations based on category and score
 */
const generateRecommendations = (category: string, score: number): string[] => {
  const recommendations: Record<string, string[]> = {
    coding: [
      'Practice at least 2-3 problems daily on LeetCode/HackerRank',
      'Focus on data structures and algorithms fundamentals',
      'Review and understand optimal solutions',
      'Participate in coding contests',
      'Build a consistent problem-solving routine',
    ],
    aptitude: [
      'Practice quantitative aptitude questions daily',
      'Work on speed and accuracy',
      'Take timed mock tests regularly',
      'Learn shortcut techniques and formulas',
      'Review mistakes and understand patterns',
    ],
    technical: [
      'Study core CS subjects thoroughly',
      'Practice explaining concepts clearly',
      'Work on real-world projects',
      'Stay updated with industry trends',
      'Prepare for system design questions',
    ],
    softSkills: [
      'Practice communication and presentation skills',
      'Prepare STAR method answers for behavioral questions',
      'Work on body language and confidence',
      'Participate in group discussions',
      'Record and review mock interviews',
    ],
    resume: [
      'Optimize resume for ATS compatibility',
      'Quantify achievements with metrics',
      'Use action verbs and industry keywords',
      'Tailor resume for each application',
      'Get feedback from peers and mentors',
    ],
  };

  return recommendations[category] || [];
};

// ==================== TIME FORMATTING ====================

/**
 * Format seconds into readable time string
 */
export const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Format duration in minutes to readable string
 */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

// ==================== DATE FORMATTING ====================

/**
 * Format date to readable string
 */
export const formatDate = (date: Date): string => {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  };
  return new Date(date).toLocaleDateString('en-US', options);
};

/**
 * Get relative time (e.g., "2 days ago")
 */
export const getRelativeTime = (date: Date): string => {
  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);

  if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
  if (weeks > 0) return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
};

/**
 * Check if date is today
 */
export const isToday = (date: Date): boolean => {
  const today = new Date();
  const checkDate = new Date(date);
  return (
    checkDate.getDate() === today.getDate() &&
    checkDate.getMonth() === today.getMonth() &&
    checkDate.getFullYear() === today.getFullYear()
  );
};

// ==================== VALIDATION ====================

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number format
 */
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^[0-9]{10}$/;
  return phoneRegex.test(phone.replace(/[-\s]/g, ''));
};

/**
 * Validate URL format
 */
export const isValidURL = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// ==================== STRING UTILITIES ====================

/**
 * Truncate string with ellipsis
 */
export const truncateString = (str: string, maxLength: number): string => {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - 3) + '...';
};

/**
 * Capitalize first letter
 */
export const capitalizeFirst = (str: string): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Convert string to title case
 */
export const toTitleCase = (str: string): string => {
  return str.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
};

// ==================== NUMBER FORMATTING ====================

/**
 * Format number with commas
 */
export const formatNumber = (num: number): string => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

/**
 * Format percentage
 */
export const formatPercentage = (value: number, decimals: number = 0): string => {
  return `${value.toFixed(decimals)}%`;
};

// ==================== ARRAY UTILITIES ====================

/**
 * Shuffle array
 */
export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Group array by key
 */
export const groupBy = <T>(
  array: T[],
  key: keyof T
): Record<string, T[]> => {
  return array.reduce((result, item) => {
    const groupKey = String(item[key]);
    if (!result[groupKey]) {
      result[groupKey] = [];
    }
    result[groupKey].push(item);
    return result;
  }, {} as Record<string, T[]>);
};

// ==================== COLOR UTILITIES ====================

/**
 * Get color based on score
 */
export const getScoreColor = (score: number): string => {
  if (score >= 80) return '#10B981'; // Green
  if (score >= 60) return '#3B82F6'; // Blue
  if (score >= 40) return '#F59E0B'; // Orange
  return '#EF4444'; // Red
};

/**
 * Convert hex to rgba
 */
export const hexToRgba = (hex: string, alpha: number): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// ==================== LOCAL STORAGE HELPERS ====================

/**
 * Safe JSON parse with fallback
 */
export const safeJsonParse = <T>(json: string, fallback: T): T => {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
};

/**
 * Generate unique ID
 */
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// ==================== STREAK CALCULATION ====================

/**
 * Calculate streak from dates
 */
export const calculateStreak = (dates: Date[]): number => {
  if (dates.length === 0) return 0;

  const sortedDates = dates
    .map((d) => new Date(d).setHours(0, 0, 0, 0))
    .sort((a, b) => b - a);

  let streak = 1;
  const today = new Date().setHours(0, 0, 0, 0);
  
  // Check if most recent date is today or yesterday
  const dayDiff = Math.floor((today - sortedDates[0]) / (1000 * 60 * 60 * 24));
  if (dayDiff > 1) return 0;

  for (let i = 1; i < sortedDates.length; i++) {
    const diff = Math.floor((sortedDates[i - 1] - sortedDates[i]) / (1000 * 60 * 60 * 24));
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
};

// ==================== PERFORMANCE METRICS ====================

/**
 * Calculate percentile rank
 */
export const calculatePercentile = (
  score: number,
  allScores: number[]
): number => {
  const sorted = [...allScores].sort((a, b) => a - b);
  const rank = sorted.filter((s) => s <= score).length;
  return Math.round((rank / sorted.length) * 100);
};

/**
 * Calculate average
 */
export const calculateAverage = (numbers: number[]): number => {
  if (numbers.length === 0) return 0;
  const sum = numbers.reduce((acc, val) => acc + val, 0);
  return Math.round((sum / numbers.length) * 100) / 100;
};
