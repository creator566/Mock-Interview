import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ReadinessMetrics, AnalyticsDashboard } from '../types';
import { ReadinessService, AnalyticsService } from '../services/DataService';
import { Colors, Gradients, Spacing, BorderRadius, FontSizes } from '../constants';
import { getReadinessLevel, formatPercentage } from '../utils/helpers';

const { width } = Dimensions.get('window');

interface DashboardScreenProps {
  onNavigate: (screen: string) => void;
}

export default function DashboardScreen({ onNavigate }: DashboardScreenProps) {
  const [metrics, setMetrics] = useState<ReadinessMetrics | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsDashboard | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [metricsData, analyticsData] = await Promise.all([
        ReadinessService.getMetrics(),
        AnalyticsService.getDashboard(),
      ]);
      setMetrics(metricsData);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  if (!metrics || !analytics) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={Gradients.primary} style={styles.gradient}>
          <Text style={styles.loadingText}>Loading...</Text>
        </LinearGradient>
      </View>
    );
  }

  const readinessLevel = getReadinessLevel(metrics.overall);

  return (
    <View style={styles.container}>
      <LinearGradient colors={Gradients.primary} style={styles.gradient}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />
          }
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.greeting}>Welcome back! 👋</Text>
            <Text style={styles.subtitle}>Track your placement readiness</Text>
          </View>

          {/* Overall Readiness Card */}
          <LinearGradient
            colors={Gradients.purple}
            style={styles.readinessCard}
          >
            <Text style={styles.cardLabel}>Overall Readiness</Text>
            <View style={styles.scoreContainer}>
              <Text style={styles.scoreText}>{metrics.overall}</Text>
              <Text style={styles.scoreUnit}>%</Text>
            </View>
            <View style={styles.levelBadge}>
              <Text style={styles.levelEmoji}>{readinessLevel.emoji}</Text>
              <Text style={styles.levelText}>{readinessLevel.label}</Text>
            </View>
          </LinearGradient>

          {/* Metrics Grid */}
          <View style={styles.metricsGrid}>
            <MetricCard
              title="Coding"
              score={metrics.coding}
              icon="💻"
              onPress={() => onNavigate('coding')}
            />
            <MetricCard
              title="Aptitude"
              score={metrics.aptitude}
              icon="🧮"
              onPress={() => onNavigate('aptitude')}
            />
            <MetricCard
              title="Technical"
              score={metrics.technical}
              icon="⚙️"
              onPress={() => onNavigate('technical')}
            />
            <MetricCard
              title="Soft Skills"
              score={metrics.softSkills}
              icon="👥"
              onPress={() => onNavigate('softSkills')}
            />
            <MetricCard
              title="Resume"
              score={metrics.resume}
              icon="📄"
              onPress={() => onNavigate('resume')}
            />
            <MetricCard
              title="Mock Interview"
              score={0}
              icon="🎯"
              onPress={() => onNavigate('interview')}
              special
            />
          </View>

          {/* Weak Areas */}
          {analytics.weakAreas.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Areas to Improve</Text>
              {analytics.weakAreas.slice(0, 3).map((area, index) => (
                <View key={index} style={styles.weakAreaCard}>
                  <View style={styles.weakAreaHeader}>
                    <Text style={styles.weakAreaTitle}>{area.topic}</Text>
                    <View style={[
                      styles.priorityBadge,
                      { backgroundColor: area.priority === 'high' ? Colors.error : area.priority === 'medium' ? Colors.warning : Colors.primary }
                    ]}>
                      <Text style={styles.priorityText}>{area.priority.toUpperCase()}</Text>
                    </View>
                  </View>
                  <View style={styles.weakAreaProgress}>
                    <View style={styles.progressBarBg}>
                      <View
                        style={[
                          styles.progressBarFill,
                          { width: `${area.currentScore}%` }
                        ]}
                      />
                    </View>
                    <Text style={styles.weakAreaScore}>
                      {area.currentScore}% → {area.targetScore}%
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionGrid}>
              <ActionButton
                title="Start Practice"
                icon="🚀"
                color={Gradients.blue}
                onPress={() => onNavigate('practice')}
              />
              <ActionButton
                title="Take Test"
                icon="📝"
                color={Gradients.green}
                onPress={() => onNavigate('test')}
              />
              <ActionButton
                title="View Analytics"
                icon="📊"
                color={Gradients.orange}
                onPress={() => onNavigate('analytics')}
              />
              <ActionButton
                title="Study Plan"
                icon="📅"
                color={Gradients.purple}
                onPress={() => onNavigate('studyPlan')}
              />
            </View>
          </View>

          {/* Recommendations */}
          {analytics.recommendations.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recommendations</Text>
              {analytics.recommendations.slice(0, 2).map((rec) => (
                <View key={rec.id} style={styles.recommendationCard}>
                  <Text style={styles.recommendationTitle}>{rec.title}</Text>
                  <Text style={styles.recommendationDescription}>
                    {rec.description}
                  </Text>
                  <View style={styles.recommendationFooter}>
                    <Text style={styles.recommendationTime}>⏱️ {rec.estimatedTime}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

// ==================== SUB COMPONENTS ====================

function MetricCard({
  title,
  score,
  icon,
  onPress,
  special = false,
}: {
  title: string;
  score: number;
  icon: string;
  onPress: () => void;
  special?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.metricCard, special && styles.specialCard]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.metricIcon}>{icon}</Text>
      <Text style={styles.metricTitle}>{title}</Text>
      {!special ? (
        <Text style={styles.metricScore}>{score}%</Text>
      ) : (
        <Text style={styles.metricCTA}>Start →</Text>
      )}
    </TouchableOpacity>
  );
}

function ActionButton({
  title,
  icon,
  color,
  onPress,
}: {
  title: string;
  icon: string;
  color: string[];
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.actionButton} onPress={onPress} activeOpacity={0.8}>
      <LinearGradient colors={color} style={styles.actionGradient}>
        <Text style={styles.actionIcon}>{icon}</Text>
        <Text style={styles.actionTitle}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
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
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 40,
    paddingHorizontal: Spacing.md,
  },
  loadingText: {
    color: Colors.text.primary,
    fontSize: FontSizes.lg,
    textAlign: 'center',
    marginTop: 100,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: FontSizes.base,
    color: Colors.text.secondary,
  },
  readinessCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  cardLabel: {
    fontSize: FontSizes.base,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: Spacing.md,
  },
  scoreText: {
    fontSize: 64,
    fontWeight: '800',
    color: Colors.text.primary,
  },
  scoreUnit: {
    fontSize: 32,
    fontWeight: '600',
    color: Colors.text.primary,
    marginLeft: 4,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.round,
  },
  levelEmoji: {
    fontSize: 20,
    marginRight: Spacing.sm,
  },
  levelText: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  metricCard: {
    width: (width - Spacing.md * 3) / 2,
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  specialCard: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderColor: Colors.secondary,
  },
  metricIcon: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  metricTitle: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  metricScore: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text.primary,
  },
  metricCTA: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.secondary,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  weakAreaCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  weakAreaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  weakAreaTitle: {
    fontSize: FontSizes.base,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  priorityBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  weakAreaProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  progressBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.overlay.light,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  weakAreaScore: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  actionButton: {
    width: (width - Spacing.md * 3) / 2,
  },
  actionGradient: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    minHeight: 100,
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  actionTitle: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text.primary,
    textAlign: 'center',
  },
  recommendationCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  recommendationTitle: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  recommendationDescription: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  recommendationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recommendationTime: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
  },
});
