import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AptitudeRoundScreen from './rounds/AptitudeRoundScreen';
import CodingRoundScreen from './rounds/CodingRoundScreen';
import TechnicalRoundScreen from './rounds/TechnicalRoundScreen';
import SoftSkillsRoundScreen from './rounds/SoftSkillsRoundScreen';
import mockInterviewData from '../data/mockInterviewData.json';

const { width } = Dimensions.get('window');

// Define constants (replace with actual imports from your constants file)
const Colors = {
  background: { primary: '#0F172A', secondary: '#1E293B' },
  text: { primary: '#FFFFFF', secondary: '#94A3B8', tertiary: '#64748B' },
  primary: '#3B82F6',
  secondary: '#8B5CF6',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  overlay: { light: 'rgba(255, 255, 255, 0.05)', medium: 'rgba(255, 255, 255, 0.1)' },
  border: { light: 'rgba(255, 255, 255, 0.1)' },
};

const Gradients = {
  primary: ['#0F172A', '#1E293B'],
  blue: ['#3B82F6', '#2563EB'],
  purple: ['#8B5CF6', '#7C3AED'],
  green: ['#10B981', '#059669'],
  orange: ['#F59E0B', '#D97706'],
};

const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
const BorderRadius = { sm: 4, md: 8, lg: 12, xl: 16, round: 999 };
const FontSizes = { xs: 10, sm: 12, base: 14, md: 16, lg: 18, xl: 20 };

interface MockInterviewScreenProps {
  onBack: () => void;
}

type Round = 'aptitude' | 'coding' | 'technical' | 'softSkills';
type RoundStatus = 'locked' | 'available' | 'inProgress' | 'completed';

interface RoundInfo {
  id: Round;
  name: string;
  icon: string;
  description: string;
  duration: string;
  questionsCount: number;
  status: RoundStatus;
  score?: number;
}

export default function MockInterviewScreen({ onBack }: MockInterviewScreenProps) {
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [currentRound, setCurrentRound] = useState<Round | null>(null);
  const [rounds, setRounds] = useState<RoundInfo[]>([
    {
      id: 'aptitude',
      name: 'Aptitude Test',
      icon: '🧮',
      description: 'Quantitative, Logical, Verbal & Data Interpretation',
      duration: '30 min',
      questionsCount: 20,
      status: 'available',
    },
    {
      id: 'coding',
      name: 'Coding Round',
      icon: '💻',
      description: 'Solve coding problems using Monaco Editor',
      duration: '60 min',
      questionsCount: 2,
      status: 'locked',
    },
    {
      id: 'technical',
      name: 'Technical Round',
      icon: '⚙️',
      description: 'CS fundamentals, DSA, OOP, Databases',
      duration: '45 min',
      questionsCount: 15,
      status: 'locked',
    },
    {
      id: 'softSkills',
      name: 'HR / Soft Skills',
      icon: '💬',
      description: 'Behavioral questions and communication skills',
      duration: '30 min',
      questionsCount: 10,
      status: 'locked',
    },
  ]);

  const [interviewResults, setInterviewResults] = useState<{
    [key in Round]?: { score: number; totalQuestions: number; correctAnswers: number };
  }>({});

  // Unlock next round when previous is completed
  const unlockNextRound = (completedRound: Round) => {
    const roundOrder: Round[] = ['aptitude', 'coding', 'technical', 'softSkills'];
    const currentIndex = roundOrder.indexOf(completedRound);

    if (currentIndex < roundOrder.length - 1) {
      const nextRound = roundOrder[currentIndex + 1];
      setRounds((prev) =>
        prev.map((r) =>
          r.id === nextRound ? { ...r, status: 'available' } : r.id === completedRound ? { ...r, status: 'completed' } : r
        )
      );
    } else {
      // Mark last round as completed
      setRounds((prev) => prev.map((r) => (r.id === completedRound ? { ...r, status: 'completed' } : r)));
    }
  };

  const handleRoundComplete = (roundId: Round, score: number, totalQuestions: number, correctAnswers: number) => {
    // Save results
    setInterviewResults((prev) => ({
      ...prev,
      [roundId]: { score, totalQuestions, correctAnswers },
    }));

    // Update round status and unlock next
    unlockNextRound(roundId);

    // Return to main screen
    setCurrentRound(null);

    // Show completion alert
    Alert.alert(
      'Round Completed! 🎉',
      `Score: ${correctAnswers}/${totalQuestions} (${score.toFixed(1)}%)\n\nYou can now proceed to the next round.`,
      [{ text: 'OK' }]
    );
  };

  const handleStartRound = (round: RoundInfo) => {
    if (round.status === 'locked') {
      Alert.alert('Round Locked', 'Complete previous rounds to unlock this round.');
      return;
    }

    if (round.status === 'completed' && interviewResults[round.id]) {
      Alert.alert(
        'Round Already Completed',
        `You scored ${interviewResults[round.id]!.correctAnswers}/${interviewResults[round.id]!.totalQuestions}. Do you want to retake?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Retake', onPress: () => setCurrentRound(round.id) },
        ]
      );
      return;
    }

    setCurrentRound(round.id);
  };

  const calculateOverallScore = () => {
    const completedRounds = Object.values(interviewResults);
    if (completedRounds.length === 0) return 0;

    const totalScore = completedRounds.reduce((sum, result) => sum + result.score, 0);
    return totalScore / completedRounds.length;
  };

  const allRoundsCompleted = rounds.every((r) => r.status === 'completed');

  // Render individual round screens
  if (currentRound === 'aptitude') {
    return (
      <AptitudeRoundScreen
        questions={mockInterviewData.aptitudeQuestions}
        onComplete={(score, total, correct) => handleRoundComplete('aptitude', score, total, correct)}
        onExit={() => setCurrentRound(null)}
      />
    );
  }

  if (currentRound === 'coding') {
    return (
      <CodingRoundScreen
        problems={mockInterviewData.codingProblems}
        onComplete={(score, total, correct) => handleRoundComplete('coding', score, total, correct)}
        onExit={() => setCurrentRound(null)}
      />
    );
  }

  if (currentRound === 'technical') {
    return (
      <TechnicalRoundScreen
        questions={mockInterviewData.technicalQuestions}
        onComplete={(score, total, correct) => handleRoundComplete('technical', score, total, correct)}
        onExit={() => setCurrentRound(null)}
      />
    );
  }

  if (currentRound === 'softSkills') {
    return (
      <SoftSkillsRoundScreen
        questions={mockInterviewData.softSkillsQuestions}
        onComplete={(score, total, correct) => handleRoundComplete('softSkills', score, total, correct)}
        onExit={() => setCurrentRound(null)}
      />
    );
  }

  // Main Mock Interview Screen
  return (
    <View style={styles.container}>
      <LinearGradient colors={Gradients.primary} style={styles.gradient}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mock Interview</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Welcome Section */}
          <View style={styles.welcomeCard}>
            <Text style={styles.welcomeTitle}>Complete Interview Preparation 🎯</Text>
            <Text style={styles.welcomeDescription}>
              Experience a full mock interview process with 4 comprehensive rounds. Complete each round sequentially to
              unlock the next.
            </Text>
          </View>

          {/* Overall Progress */}
          {Object.keys(interviewResults).length > 0 && (
            <View style={styles.progressCard}>
              <Text style={styles.progressTitle}>Overall Progress</Text>
              <View style={styles.progressStats}>
                <View style={styles.progressStat}>
                  <Text style={styles.progressStatValue}>{Object.keys(interviewResults).length}/4</Text>
                  <Text style={styles.progressStatLabel}>Rounds Completed</Text>
                </View>
                <View style={styles.progressStat}>
                  <Text style={styles.progressStatValue}>{calculateOverallScore().toFixed(1)}%</Text>
                  <Text style={styles.progressStatLabel}>Average Score</Text>
                </View>
              </View>

              {allRoundsCompleted && (
                <LinearGradient colors={Gradients.green} style={styles.completionBadge}>
                  <Text style={styles.completionBadgeText}>🎉 All Rounds Completed!</Text>
                </LinearGradient>
              )}
            </View>
          )}

          {/* Company Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Target Company</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.companyScroll}>
              {mockInterviewData.companies.map((company) => (
                <TouchableOpacity
                  key={company.name}
                  style={[styles.companyCard, selectedCompany === company.name && styles.companyCardSelected]}
                  onPress={() => setSelectedCompany(company.name)}
                >
                  <Text style={styles.companyName}>{company.name}</Text>
                  <Text style={styles.companyRounds}>{company.rounds.join(' • ')}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Interview Rounds */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Interview Rounds</Text>
            {rounds.map((round, index) => (
              <RoundCard
                key={round.id}
                round={round}
                index={index}
                result={interviewResults[round.id]}
                onStart={() => handleStartRound(round)}
              />
            ))}
          </View>

          {/* Instructions */}
          <View style={styles.instructionsCard}>
            <Text style={styles.instructionsTitle}>📋 Instructions</Text>
            <Text style={styles.instructionText}>• Complete rounds in sequential order</Text>
            <Text style={styles.instructionText}>• Each round must be completed to unlock the next</Text>
            <Text style={styles.instructionText}>• You can retake any completed round</Text>
            <Text style={styles.instructionText}>• Final score is the average of all rounds</Text>
            <Text style={styles.instructionText}>• Code is executed locally and matched with expected output</Text>
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

// ==================== ROUND CARD COMPONENT ====================

interface RoundCardProps {
  round: RoundInfo;
  index: number;
  result?: { score: number; totalQuestions: number; correctAnswers: number };
  onStart: () => void;
}

function RoundCard({ round, index, result, onStart }: RoundCardProps) {
  const getStatusColor = () => {
    switch (round.status) {
      case 'completed':
        return Colors.success;
      case 'available':
        return Colors.primary;
      case 'inProgress':
        return Colors.warning;
      default:
        return Colors.text.tertiary;
    }
  };

  const getStatusText = () => {
    switch (round.status) {
      case 'completed':
        return 'Completed';
      case 'available':
        return 'Start';
      case 'inProgress':
        return 'Continue';
      default:
        return 'Locked';
    }
  };

  return (
    <TouchableOpacity
      style={[styles.roundCard, round.status === 'locked' && styles.roundCardLocked]}
      onPress={onStart}
      activeOpacity={round.status === 'locked' ? 1 : 0.7}
      disabled={round.status === 'locked'}
    >
      <View style={styles.roundCardLeft}>
        <View style={[styles.roundNumber, { backgroundColor: getStatusColor() }]}>
          <Text style={styles.roundNumberText}>{index + 1}</Text>
        </View>
        <View style={styles.roundInfo}>
          <View style={styles.roundTitleRow}>
            <Text style={styles.roundIcon}>{round.icon}</Text>
            <Text style={styles.roundName}>{round.name}</Text>
          </View>
          <Text style={styles.roundDescription}>{round.description}</Text>
          <View style={styles.roundMeta}>
            <Text style={styles.roundMetaText}>⏱️ {round.duration}</Text>
            <Text style={styles.roundMetaText}>• {round.questionsCount} questions</Text>
          </View>
          {result && (
            <View style={styles.roundResult}>
              <Text style={styles.roundResultText}>
                Score: {result.correctAnswers}/{result.totalQuestions} ({result.score.toFixed(1)}%)
              </Text>
            </View>
          )}
        </View>
      </View>

      <View style={[styles.roundButton, { backgroundColor: getStatusColor() }]}>
        <Text style={styles.roundButtonText}>{getStatusText()}</Text>
      </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: 50,
    paddingBottom: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.overlay.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 20,
    color: Colors.text.primary,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  welcomeCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  welcomeDescription: {
    fontSize: FontSizes.base,
    color: Colors.text.secondary,
    lineHeight: 22,
  },
  progressCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  progressTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  progressStats: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  progressStat: {
    flex: 1,
    alignItems: 'center',
  },
  progressStatValue: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  progressStatLabel: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  completionBadge: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  completionBadgeText: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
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
  companyScroll: {
    marginHorizontal: -Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  companyCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginRight: Spacing.md,
    minWidth: 150,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  companyCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  companyName: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  companyRounds: {
    fontSize: FontSizes.xs,
    color: Colors.text.secondary,
  },
  roundCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  roundCardLocked: {
    opacity: 0.5,
  },
  roundCardLeft: {
    flexDirection: 'row',
    flex: 1,
    gap: Spacing.md,
  },
  roundNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundNumberText: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: Colors.text.primary,
  },
  roundInfo: {
    flex: 1,
  },
  roundTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  roundIcon: {
    fontSize: 20,
  },
  roundName: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  roundDescription: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  roundMeta: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  roundMetaText: {
    fontSize: FontSizes.xs,
    color: Colors.text.tertiary,
  },
  roundResult: {
    marginTop: Spacing.xs,
    backgroundColor: Colors.overlay.light,
    padding: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  roundResultText: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.success,
  },
  roundButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  roundButtonText: {
    fontSize: FontSizes.sm,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  instructionsCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  instructionsTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  instructionText: {
    fontSize: FontSizes.base,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
    lineHeight: 22,
  },
});
