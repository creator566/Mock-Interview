import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ReadinessMetrics,
  CodingProgress,
  AptitudeResult,
  MockInterview,
} from '../types';
import {
  ReadinessService,
  CodingService,
  AptitudeService,
  InterviewService,
} from '../services/DataService';
import {
  Colors,
  Gradients,
  Spacing,
  BorderRadius,
  FontSizes,
  READINESS_LEVELS,
} from '../constants';
import {
  getReadinessLevel,
  formatDate,
  getRelativeTime,
  calculateAverage,
  getScoreColor,
} from '../utils/helpers';

const { width } = Dimensions.get('window');

interface AnalyticsScreenProps {
  onBack: () => void;
}

export default function AnalyticsScreen({ onBack }: AnalyticsScreenProps) {
  const [metrics, setMetrics] = useState<ReadinessMetrics | null>(null);
  const [codingProgress, setCodingProgress] = useState<CodingProgress | null>(null);
  const [aptitudeResults, setAptitudeResults] = useState<AptitudeResult[]>([]);
  const [mockInterviews, setMockInterviews] = useState<MockInterview[]>([]);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'coding' | 'tests'>('overview');

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const [metricsData, coding, aptitude, interviews] = await Promise.all([
        ReadinessService.getMetrics(),
        CodingService.getProgress(),
        AptitudeService.getResults(),
        InterviewService.getInterviews(),
      ]);

      setMetrics(metricsData);
      setCodingProgress(coding);
      setAptitudeResults(aptitude);
      setMockInterviews(interviews);
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  };

  if (!metrics) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={Gradients.primary} style={styles.gradient}>
          <Text style={styles.loadingText}>Loading analytics...</Text>
        </LinearGradient>
      </View>
    );
  }

  const readinessLevel = getReadinessLevel(metrics.overall);

  return (
    <View style={styles.container}>
      <LinearGradient colors={Gradients.primary} style={styles.gradient}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Analytics</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Tab Selector */}
        <View style={styles.tabContainer}>
          <TabButton
            title="Overview"
            active={selectedTab === 'overview'}
            onPress={() => setSelectedTab('overview')}
          />
          <TabButton
            title="Coding"
            active={selectedTab === 'coding'}
            onPress={() => setSelectedTab('coding')}
          />
          <TabButton
            title="Tests"
            active={selectedTab === 'tests'}
            onPress={() => setSelectedTab('tests')}
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {selectedTab === 'overview' && (
            <OverviewTab
              metrics={metrics}
              readinessLevel={readinessLevel}
              mockInterviews={mockInterviews}
            />
          )}

          {selectedTab === 'coding' && codingProgress && (
            <CodingTab progress={codingProgress} />
          )}

          {selectedTab === 'tests' && (
            <TestsTab
              aptitudeResults={aptitudeResults}
              mockInterviews={mockInterviews}
            />
          )}
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

// ==================== OVERVIEW TAB ====================

function OverviewTab({
  metrics,
  readinessLevel,
  mockInterviews,
}: {
  metrics: ReadinessMetrics;
  readinessLevel: typeof READINESS_LEVELS[0];
  mockInterviews: MockInterview[];
}) {
  const allScores = [
    { label: 'Coding', score: metrics.coding, icon: '💻' },
    { label: 'Aptitude', score: metrics.aptitude, icon: '🧮' },
    { label: 'Technical', score: metrics.technical, icon: '⚙️' },
    { label: 'Soft Skills', score: metrics.softSkills, icon: '👥' },
    { label: 'Resume', score: metrics.resume, icon: '📄' },
  ];

  const passedInterviews = mockInterviews.filter((i) => i.passed).length;
  const totalInterviews = mockInterviews.length;
  const successRate = totalInterviews > 0
    ? Math.round((passedInterviews / totalInterviews) * 100)
    : 0;

  return (
    <View>
      {/* Overall Readiness */}
      <LinearGradient colors={Gradients.purple} style={styles.overallCard}>
        <Text style={styles.overallLabel}>Overall Readiness</Text>
        <Text style={styles.overallScore}>{metrics.overall}%</Text>
        <View style={styles.levelBadge}>
          <Text style={styles.levelEmoji}>{readinessLevel.emoji}</Text>
          <Text style={styles.levelText}>{readinessLevel.label}</Text>
        </View>
        <Text style={styles.lastUpdated}>
          Last updated: {getRelativeTime(metrics.lastUpdated)}
        </Text>
      </LinearGradient>

      {/* Score Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Score Breakdown</Text>
        {allScores.map((item, index) => (
          <View key={index} style={styles.scoreRow}>
            <View style={styles.scoreLeft}>
              <Text style={styles.scoreIcon}>{item.icon}</Text>
              <Text style={styles.scoreLabel}>{item.label}</Text>
            </View>
            <View style={styles.scoreRight}>
              <View style={styles.scoreBar}>
                <View
                  style={[
                    styles.scoreBarFill,
                    {
                      width: `${item.score}%`,
                      backgroundColor: getScoreColor(item.score),
                    },
                  ]}
                />
              </View>
              <Text style={styles.scoreValue}>{item.score}%</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <StatCard
          title="Interviews"
          value={totalInterviews.toString()}
          subtitle="Completed"
          icon="🎯"
        />
        <StatCard
          title="Success Rate"
          value={`${successRate}%`}
          subtitle="Pass rate"
          icon="✅"
        />
      </View>
    </View>
  );
}

// ==================== CODING TAB ====================

function CodingTab({ progress }: { progress: CodingProgress }) {
  const difficultyData = [
    { label: 'Easy', count: progress.easyCount, color: Colors.success },
    { label: 'Medium', count: progress.mediumCount, color: Colors.warning },
    { label: 'Hard', count: progress.hardCount, color: Colors.error },
  ];

  const topTopics = Object.entries(progress.topicWiseProgress)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <View>
      {/* Total Problems */}
      <LinearGradient colors={Gradients.blue} style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Problems Solved</Text>
        <Text style={styles.totalValue}>{progress.totalSolved}</Text>
        {progress.streak > 0 && (
          <View style={styles.streakBadge}>
            <Text style={styles.streakText}>🔥 {progress.streak} day streak</Text>
          </View>
        )}
      </LinearGradient>

      {/* Difficulty Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Difficulty Breakdown</Text>
        {difficultyData.map((item, index) => (
          <View key={index} style={styles.difficultyRow}>
            <View style={styles.difficultyLeft}>
              <View style={[styles.difficultyDot, { backgroundColor: item.color }]} />
              <Text style={styles.difficultyLabel}>{item.label}</Text>
            </View>
            <Text style={styles.difficultyValue}>{item.count}</Text>
          </View>
        ))}
      </View>

      {/* Top Topics */}
      {topTopics.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Topics Practiced</Text>
          {topTopics.map(([topic, count], index) => (
            <View key={index} style={styles.topicRow}>
              <Text style={styles.topicLabel}>{topic}</Text>
              <Text style={styles.topicCount}>{count} problems</Text>
            </View>
          ))}
        </View>
      )}

      {/* Average Time */}
      {progress.averageTimePerProblem > 0 && (
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Average Time Per Problem</Text>
          <Text style={styles.statValue}>
            {Math.round(progress.averageTimePerProblem / 60)} minutes
          </Text>
        </View>
      )}
    </View>
  );
}

// ==================== TESTS TAB ====================

function TestsTab({
  aptitudeResults,
  mockInterviews,
}: {
  aptitudeResults: AptitudeResult[];
  mockInterviews: MockInterview[];
}) {
  const recentTests = aptitudeResults.slice(-5).reverse();
  const averageScore = aptitudeResults.length > 0
    ? calculateAverage(aptitudeResults.map((r) => r.percentage))
    : 0;

  const recentInterviews = mockInterviews.slice(-3).reverse();

  return (
    <View>
      {/* Average Score */}
      {aptitudeResults.length > 0 && (
        <LinearGradient colors={Gradients.green} style={styles.avgCard}>
          <Text style={styles.avgLabel}>Average Aptitude Score</Text>
          <Text style={styles.avgValue}>{averageScore}%</Text>
          <Text style={styles.avgSubtext}>
            Based on {aptitudeResults.length} tests
          </Text>
        </LinearGradient>
      )}

      {/* Recent Aptitude Tests */}
      {recentTests.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Aptitude Tests</Text>
          {recentTests.map((result, index) => (
            <View key={index} style={styles.testResultCard}>
              <View style={styles.testHeader}>
                <Text style={styles.testDate}>
                  {formatDate(result.attemptedDate)}
                </Text>
                <View
                  style={[
                    styles.testBadge,
                    {
                      backgroundColor: result.passed
                        ? 'rgba(16, 185, 129, 0.2)'
                        : 'rgba(239, 68, 68, 0.2)',
                    },
                  ]}
                >
                  <Text style={styles.testBadgeText}>
                    {result.passed ? 'PASSED' : 'FAILED'}
                  </Text>
                </View>
              </View>
              <Text style={styles.testScore}>{result.percentage}%</Text>
              <Text style={styles.testDetails}>
                {result.correctAnswers}/{result.totalQuestions} correct •{' '}
                {Math.round(result.timeTaken / 60)} min
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Recent Mock Interviews */}
      {recentInterviews.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Mock Interviews</Text>
          {recentInterviews.map((interview) => (
            <View key={interview.id} style={styles.interviewCard}>
              <View style={styles.interviewHeader}>
                <Text style={styles.interviewCompany}>{interview.companyName}</Text>
                <Text style={styles.interviewScore}>{interview.overallScore}%</Text>
              </View>
              <Text style={styles.interviewDate}>
                {formatDate(interview.attemptedDate)}
              </Text>
              <Text style={styles.interviewRounds}>
                {interview.rounds.length} rounds completed
              </Text>
            </View>
          ))}
        </View>
      )}

      {aptitudeResults.length === 0 && mockInterviews.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={styles.emptyText}>No test data yet</Text>
          <Text style={styles.emptySubtext}>
            Start taking tests to see your analytics here
          </Text>
        </View>
      )}
    </View>
  );
}

// ==================== SUB COMPONENTS ====================

function TabButton({
  title,
  active,
  onPress,
}: {
  title: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.tab, active && styles.activeTab]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.tabText, active && styles.activeTabText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: string;
}) {
  return (
    <View style={styles.statCardSmall}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValueSmall}>{value}</Text>
      <Text style={styles.statSubtitle}>{subtitle}</Text>
    </View>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  gradient: {
    flex: 1,
  },
  loadingText: {
    color: Colors.text.primary,
    fontSize: FontSizes.lg,
    textAlign: 'center',
    marginTop: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: Spacing.md,
  },
  backButton: {
    padding: Spacing.sm,
  },
  backButtonText: {
    color: Colors.primary,
    fontSize: FontSizes.base,
    fontWeight: '600',
  },
  headerTitle: {
    color: Colors.text.primary,
    fontSize: FontSizes.xl,
    fontWeight: '700',
  },
  placeholder: {
    width: 60,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.overlay.light,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    color: Colors.text.secondary,
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
  activeTabText: {
    color: Colors.text.primary,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  overallCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  overallLabel: {
    fontSize: FontSizes.base,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  overallScore: {
    fontSize: 56,
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.round,
    marginBottom: Spacing.sm,
  },
  levelEmoji: {
    fontSize: 18,
    marginRight: Spacing.sm,
  },
  levelText: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  lastUpdated: {
    fontSize: FontSizes.sm,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  scoreLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreIcon: {
    fontSize: 24,
    marginRight: Spacing.sm,
  },
  scoreLabel: {
    fontSize: FontSizes.base,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  scoreRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  scoreBar: {
    width: 100,
    height: 8,
    backgroundColor: Colors.overlay.light,
    borderRadius: 4,
    overflow: 'hidden',
  },
  scoreBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  scoreValue: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text.primary,
    width: 45,
    textAlign: 'right',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statCardSmall: {
    flex: 1,
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  statTitle: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  statValueSmall: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  statSubtitle: {
    fontSize: FontSizes.xs,
    color: Colors.text.tertiary,
  },
  totalCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  totalLabel: {
    fontSize: FontSizes.base,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  totalValue: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.text.primary,
  },
  streakBadge: {
    marginTop: Spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
  },
  streakText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  difficultyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  difficultyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  difficultyDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: Spacing.sm,
  },
  difficultyLabel: {
    fontSize: FontSizes.base,
    color: Colors.text.primary,
    fontWeight: '500',
  },
  difficultyValue: {
    fontSize: FontSizes.base,
    color: Colors.text.primary,
    fontWeight: '700',
  },
  topicRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  topicLabel: {
    fontSize: FontSizes.base,
    color: Colors.text.primary,
  },
  topicCount: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
  },
  statCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: FontSizes.md,
    color: Colors.text.secondary,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.text.primary,
  },
  avgCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  avgLabel: {
    fontSize: FontSizes.base,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  avgValue: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  avgSubtext: {
    fontSize: FontSizes.sm,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  testResultCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  testHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  testDate: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
  },
  testBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  testBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  testScore: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  testDetails: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
  },
  interviewCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  interviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  interviewCompany: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  interviewScore: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: Colors.primary,
  },
  interviewDate: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  interviewRounds: {
    fontSize: FontSizes.sm,
    color: Colors.text.tertiary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: Spacing.md,
  },
  emptyText: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  emptySubtext: {
    fontSize: FontSizes.md,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
});
