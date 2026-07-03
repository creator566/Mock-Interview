import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  UserProfile,
  ReadinessMetrics,
  CodingProgress,
  AptitudeResult,
  MockInterview,
  Resume,
  StudyPlan,
  Notification,
  AnalyticsDashboard,
  WeakArea,
} from '../types';
import { STORAGE_KEYS } from '../constants';
import {
  calculateOverallReadiness,
  identifyWeakAreas,
  generateId,
  safeJsonParse,
} from '../utils/helpers';

// ==================== USER PROFILE SERVICE ====================

export const UserService = {
  async getProfile(): Promise<UserProfile | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      return data ? safeJsonParse(data, null) : null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  },

  async saveProfile(profile: UserProfile): Promise<boolean> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.USER_PROFILE,
        JSON.stringify(profile)
      );
      return true;
    } catch (error) {
      console.error('Error saving user profile:', error);
      return false;
    }
  },

  async updateProfile(updates: Partial<UserProfile>): Promise<boolean> {
    try {
      const currentProfile = await this.getProfile();
      if (!currentProfile) return false;

      const updatedProfile = {
        ...currentProfile,
        ...updates,
        updatedAt: new Date(),
      };

      return await this.saveProfile(updatedProfile);
    } catch (error) {
      console.error('Error updating user profile:', error);
      return false;
    }
  },
};

// ==================== READINESS METRICS SERVICE ====================

export const ReadinessService = {
  async getMetrics(): Promise<ReadinessMetrics> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.READINESS_METRICS);
      if (data) {
        const metrics = safeJsonParse<ReadinessMetrics>(data, this.getDefaultMetrics());
        metrics.overall = calculateOverallReadiness(metrics);
        return metrics;
      }
      return this.getDefaultMetrics();
    } catch (error) {
      console.error('Error getting readiness metrics:', error);
      return this.getDefaultMetrics();
    }
  },

  async updateMetrics(
    updates: Partial<Omit<ReadinessMetrics, 'overall' | 'lastUpdated'>>
  ): Promise<boolean> {
    try {
      const current = await this.getMetrics();
      const updated: ReadinessMetrics = {
        ...current,
        ...updates,
        overall: 0, // Will be calculated
        lastUpdated: new Date(),
      };
      updated.overall = calculateOverallReadiness(updated);

      await AsyncStorage.setItem(
        STORAGE_KEYS.READINESS_METRICS,
        JSON.stringify(updated)
      );
      return true;
    } catch (error) {
      console.error('Error updating readiness metrics:', error);
      return false;
    }
  },

  getDefaultMetrics(): ReadinessMetrics {
    return {
      overall: 0,
      coding: 0,
      aptitude: 0,
      technical: 0,
      softSkills: 0,
      resume: 0,
      lastUpdated: new Date(),
    };
  },
};

// ==================== CODING PROGRESS SERVICE ====================

export const CodingService = {
  async getProgress(): Promise<CodingProgress> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CODING_PROGRESS);
      return data ? safeJsonParse(data, this.getDefaultProgress()) : this.getDefaultProgress();
    } catch (error) {
      console.error('Error getting coding progress:', error);
      return this.getDefaultProgress();
    }
  },

  async updateProgress(updates: Partial<CodingProgress>): Promise<boolean> {
    try {
      const current = await this.getProgress();
      const updated = {
        ...current,
        ...updates,
      };

      await AsyncStorage.setItem(
        STORAGE_KEYS.CODING_PROGRESS,
        JSON.stringify(updated)
      );

      // Update readiness metrics
      const score = this.calculateCodingScore(updated);
      await ReadinessService.updateMetrics({ coding: score });

      return true;
    } catch (error) {
      console.error('Error updating coding progress:', error);
      return false;
    }
  },

  calculateCodingScore(progress: CodingProgress): number {
    // Simple scoring algorithm based on problems solved
    const totalProblems = progress.totalSolved;
    const streakBonus = Math.min(progress.streak * 2, 20); // Max 20 bonus
    
    let baseScore = 0;
    if (totalProblems >= 200) baseScore = 80;
    else if (totalProblems >= 150) baseScore = 70;
    else if (totalProblems >= 100) baseScore = 60;
    else if (totalProblems >= 50) baseScore = 45;
    else if (totalProblems >= 25) baseScore = 30;
    else baseScore = (totalProblems / 25) * 30;

    return Math.min(baseScore + streakBonus, 100);
  },

  getDefaultProgress(): CodingProgress {
    return {
      totalSolved: 0,
      easyCount: 0,
      mediumCount: 0,
      hardCount: 0,
      topicWiseProgress: {},
      streak: 0,
      averageTimePerProblem: 0,
    };
  },
};

// ==================== APTITUDE SERVICE ====================

export const AptitudeService = {
  async getResults(): Promise<AptitudeResult[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.APTITUDE_RESULTS);
      return data ? safeJsonParse(data, []) : [];
    } catch (error) {
      console.error('Error getting aptitude results:', error);
      return [];
    }
  },

  async saveResult(result: AptitudeResult): Promise<boolean> {
    try {
      const results = await this.getResults();
      results.push(result);

      await AsyncStorage.setItem(
        STORAGE_KEYS.APTITUDE_RESULTS,
        JSON.stringify(results)
      );

      // Update readiness metrics
      const score = this.calculateAptitudeScore(results);
      await ReadinessService.updateMetrics({ aptitude: score });

      return true;
    } catch (error) {
      console.error('Error saving aptitude result:', error);
      return false;
    }
  },

  calculateAptitudeScore(results: AptitudeResult[]): number {
    if (results.length === 0) return 0;
    
    // Take average of last 10 tests
    const recentResults = results.slice(-10);
    const totalPercentage = recentResults.reduce(
      (sum, result) => sum + result.percentage,
      0
    );
    return Math.round(totalPercentage / recentResults.length);
  },
};

// ==================== MOCK INTERVIEW SERVICE ====================

export const InterviewService = {
  async getInterviews(): Promise<MockInterview[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.MOCK_INTERVIEWS);
      return data ? safeJsonParse(data, []) : [];
    } catch (error) {
      console.error('Error getting mock interviews:', error);
      return [];
    }
  },

  async saveInterview(interview: MockInterview): Promise<boolean> {
    try {
      const interviews = await this.getInterviews();
      interviews.push(interview);

      await AsyncStorage.setItem(
        STORAGE_KEYS.MOCK_INTERVIEWS,
        JSON.stringify(interviews)
      );

      // Update readiness metrics (technical and soft skills)
      await this.updateReadinessFromInterviews(interviews);

      return true;
    } catch (error) {
      console.error('Error saving mock interview:', error);
      return false;
    }
  },

  async updateReadinessFromInterviews(interviews: MockInterview[]): Promise<void> {
    if (interviews.length === 0) return;

    const recentInterviews = interviews.slice(-5);
    
    // Calculate technical score from technical rounds
    const technicalScores = recentInterviews
      .flatMap(i => i.rounds.filter(r => r.type === 'technical'))
      .map(r => r.score);
    
    const technicalScore = technicalScores.length > 0
      ? technicalScores.reduce((a, b) => a + b, 0) / technicalScores.length
      : 0;

    // Calculate soft skills score from HR rounds
    const hrScores = recentInterviews
      .flatMap(i => i.rounds.filter(r => r.type === 'hr'))
      .map(r => r.score);
    
    const softSkillsScore = hrScores.length > 0
      ? hrScores.reduce((a, b) => a + b, 0) / hrScores.length
      : 0;

    await ReadinessService.updateMetrics({
      technical: Math.round(technicalScore),
      softSkills: Math.round(softSkillsScore),
    });
  },
};

// ==================== RESUME SERVICE ====================

export const ResumeService = {
  async getResume(): Promise<Resume | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.RESUME_DATA);
      return data ? safeJsonParse(data, null) : null;
    } catch (error) {
      console.error('Error getting resume:', error);
      return null;
    }
  },

  async saveResume(resume: Resume): Promise<boolean> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.RESUME_DATA,
        JSON.stringify(resume)
      );

      // Update readiness metrics
      await ReadinessService.updateMetrics({ resume: resume.atsScore });

      return true;
    } catch (error) {
      console.error('Error saving resume:', error);
      return false;
    }
  },

  calculateATSScore(resume: Resume): number {
    let score = 0;
    
    // Personal info completeness (20 points)
    if (resume.personalInfo.fullName) score += 5;
    if (resume.personalInfo.email) score += 5;
    if (resume.personalInfo.phone) score += 5;
    if (resume.personalInfo.linkedin || resume.personalInfo.github) score += 5;

    // Content sections (40 points)
    if (resume.summary && resume.summary.length > 50) score += 10;
    if (resume.education.length > 0) score += 10;
    if (resume.experience.length > 0) score += 10;
    if (resume.skills.technical.length > 0) score += 10;

    // Projects and extras (20 points)
    if (resume.projects.length > 0) score += 10;
    if (resume.certifications.length > 0 || resume.achievements.length > 0) score += 10;

    // Keywords and formatting (20 points)
    const hasActionVerbs = resume.experience.some(exp =>
      exp.responsibilities.some(r =>
        /^(Developed|Created|Implemented|Designed|Led|Managed|Built|Improved)/i.test(r)
      )
    );
    if (hasActionVerbs) score += 10;

    const hasMetrics = resume.experience.some(exp =>
      exp.achievements.some(a => /\d+/.test(a))
    );
    if (hasMetrics) score += 10;

    return Math.min(score, 100);
  },
};

// ==================== ANALYTICS SERVICE ====================

export const AnalyticsService = {
  async getDashboard(): Promise<AnalyticsDashboard> {
    try {
      const readinessScore = await ReadinessService.getMetrics();
      const weakAreas = identifyWeakAreas(readinessScore);
      
      return {
        readinessScore,
        progressOverTime: [], // Will be implemented with time-series data
        weakAreas,
        strengths: this.identifyStrengths(readinessScore),
        recommendations: this.generateRecommendations(weakAreas),
        upcomingMilestones: [],
      };
    } catch (error) {
      console.error('Error getting analytics dashboard:', error);
      throw error;
    }
  },

  identifyStrengths(metrics: ReadinessMetrics): string[] {
    const strengths: string[] = [];
    const threshold = 70;

    if (metrics.coding >= threshold) strengths.push('Coding');
    if (metrics.aptitude >= threshold) strengths.push('Aptitude');
    if (metrics.technical >= threshold) strengths.push('Technical Knowledge');
    if (metrics.softSkills >= threshold) strengths.push('Soft Skills');
    if (metrics.resume >= threshold) strengths.push('Resume Quality');

    return strengths;
  },

  generateRecommendations(weakAreas: WeakArea[]) {
    return weakAreas.slice(0, 3).map(area => ({
      id: generateId(),
      category: area.category,
      priority: area.priority,
      title: `Improve ${area.topic}`,
      description: `Your ${area.topic} score is ${area.currentScore}%. Focus on reaching ${area.targetScore}%.`,
      actionItems: area.recommendations,
      estimatedTime: area.priority === 'high' ? '1-2 weeks' : '2-4 weeks',
    }));
  },
};

// ==================== NOTIFICATION SERVICE ====================

export const NotificationService = {
  async getNotifications(): Promise<Notification[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      return data ? safeJsonParse(data, []) : [];
    } catch (error) {
      console.error('Error getting notifications:', error);
      return [];
    }
  },

  async addNotification(notification: Omit<Notification, 'id'>): Promise<boolean> {
    try {
      const notifications = await this.getNotifications();
      const newNotification: Notification = {
        ...notification,
        id: generateId(),
      };
      
      notifications.unshift(newNotification);
      
      // Keep only last 50 notifications
      const trimmed = notifications.slice(0, 50);

      await AsyncStorage.setItem(
        STORAGE_KEYS.NOTIFICATIONS,
        JSON.stringify(trimmed)
      );

      return true;
    } catch (error) {
      console.error('Error adding notification:', error);
      return false;
    }
  },

  async markAsRead(id: string): Promise<boolean> {
    try {
      const notifications = await this.getNotifications();
      const updated = notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      );

      await AsyncStorage.setItem(
        STORAGE_KEYS.NOTIFICATIONS,
        JSON.stringify(updated)
      );

      return true;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return false;
    }
  },

  async clearAll(): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify([]));
      return true;
    } catch (error) {
      console.error('Error clearing notifications:', error);
      return false;
    }
  },
};

export { CodeExecutionService } from './CodingServiceExtended';
