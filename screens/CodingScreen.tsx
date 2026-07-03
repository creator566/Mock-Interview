import React, { useState, useEffect } from 'react';
import EnhancedCodingScreen from './EnhancedCodingScreen';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Colors,
  Gradients,
  Spacing,
  BorderRadius,
  FontSizes,
} from '../constants';
import { CodingProblem, TestCase } from '../types';
import { CodingService, CodeExecutionService } from '../services/DataService';
import { formatTime } from '../utils/helpers';

const { width } = Dimensions.get('window');

interface CodingScreenProps {
  onBack: () => void;
}

type Tab = 'problems' | 'practice' | 'history';
type Difficulty = 'easy' | 'medium' | 'hard' | 'all';

export default function CodingScreen({ onBack }: CodingScreenProps) {
  const [selectedTab, setSelectedTab] = useState<Tab>('problems');
  const [difficulty, setDifficulty] = useState<Difficulty>('all');
  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<CodingProblem | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProblems();
  }, [difficulty]);

  const loadProblems = async () => {
    setLoading(true);
    try {
      const allProblems = await CodingService.getProblems();
      const filtered = difficulty === 'all'
      ? allProblems
      : allProblems.filter((p) => p.difficulty === difficulty);
      setProblems(filtered);
    } catch (error) {
      console.error('Error loading problems:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProblemSelect = (problem: CodingProblem) => {
    setSelectedProblem(problem);
    setSelectedTab('practice');
  };

  const handleExit = () => {
    setSelectedProblem(null);
    setSelectedTab('problems');
  };

  // Only render EnhancedCodingScreen when a problem is selected
  if (selectedProblem) {
    return (
      <EnhancedCodingScreen
      problem={selectedProblem}
      onSubmit={(result) => {
        // Handle submission
        console.log('Test Results:', result);
        if (result.allPassed) {
          // Update progress, save to database, etc.
          Alert.alert(
            'Success!',
            'Problem solved successfully!',
            [
              {
                text: 'Back to Problems',
                onPress: handleExit
              }
            ]
          );
        }
      }}
      onExit={handleExit}
      />
    );
  }

  return (
    <View style={styles.container}>
    {/* Header */}
    <LinearGradient colors={Gradients.primary} style={styles.header}>
    <TouchableOpacity onPress={onBack} style={styles.backButton}>
    <Text style={styles.backIcon}>←</Text>
    </TouchableOpacity>
    <Text style={styles.headerTitle}>Coding Practice</Text>
    <View style={{ width: 40 }} />
    </LinearGradient>

    {/* Problems List */}
    <ProblemsTab
    difficulty={difficulty}
    setDifficulty={setDifficulty}
    problems={problems}
    loading={loading}
    onProblemSelect={handleProblemSelect}
    />
    </View>
  );
}

// ==================== PROBLEMS TAB ====================

interface ProblemsTabProps {
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  problems: CodingProblem[];
  loading: boolean;
  onProblemSelect: (problem: CodingProblem) => void;
}

function ProblemsTab({
  difficulty,
  setDifficulty,
  problems,
  loading,
  onProblemSelect,
}: ProblemsTabProps) {
  return (
    <ScrollView
    contentContainerStyle={styles.scrollContent}
    showsVerticalScrollIndicator={false}
    >
    {/* Difficulty Filter */}
    <View style={styles.filterContainer}>
    <DifficultyChip
    label="All"
    active={difficulty === 'all'}
    onPress={() => setDifficulty('all')}
    />
    <DifficultyChip
    label="Easy"
    active={difficulty === 'easy'}
    onPress={() => setDifficulty('easy')}
    color={Colors.success}
    />
    <DifficultyChip
    label="Medium"
    active={difficulty === 'medium'}
    onPress={() => setDifficulty('medium')}
    color={Colors.warning}
    />
    <DifficultyChip
    label="Hard"
    active={difficulty === 'hard'}
    onPress={() => setDifficulty('hard')}
    color={Colors.error}
    />
    </View>

    {/* Problems List */}
    {loading ? (
      <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={styles.loadingText}>Loading problems...</Text>
      </View>
    ) : (
      <View style={styles.problemsList}>
      {problems.map((problem) => (
        <ProblemCard
        key={problem.id}
        problem={problem}
        onPress={() => onProblemSelect(problem)}
        />
      ))}
      {problems.length === 0 && (
        <View style={styles.emptyState}>
        <Text style={styles.emptyText}>No problems found</Text>
        <Text style={styles.emptySubtext}>
        Try selecting a different difficulty level
        </Text>
        </View>
      )}
      </View>
    )}
    </ScrollView>
  );
}

// ==================== PRACTICE TAB ====================

interface PracticeTabProps {
  problem: CodingProblem;
  onComplete: () => void;
}

function PracticeTab({ problem, onComplete }: PracticeTabProps) {
  const [code, setCode] = useState(problem.starterCode || '');
  const [language, setLanguage] = useState('python');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [showTestResults, setShowTestResults] = useState(false);
  const [testResults, setTestResults] = useState<any[]>([]);
  const [timer, setTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput('Running code...\n');
    setShowTestResults(false);

    try {
      // Run with sample input
      const result = await CodeExecutionService.executeCode(
        code,
        language,
        problem.sampleInput || ''
      );

      setOutput(result.output || result.error || 'No output');
    } catch (error: any) {
      setOutput(`Error: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    setIsRunning(true);
    setShowTestResults(false);
    setOutput('Running test cases...\n');

    try {
      const results = await CodeExecutionService.runTestCases(
        code,
        language,
        problem.testCases
      );

      setTestResults(results);
      setShowTestResults(true);

      const allPassed = results.every((r) => r.passed);

      if (allPassed) {
        setIsTimerRunning(false);

        // Save solution
        await CodingService.saveSolution({
          problemId: problem.id,
          code,
          language,
          timeSpent: timer,
          passed: true,
        });

        Alert.alert(
          '🎉 Success!',
          `All test cases passed!\nTime: ${formatTime(timer)}`,
                    [
                      {
                        text: 'Continue',
                        onPress: onComplete,
                      },
                    ]
        );
      } else {
        setOutput(
          `${results.filter((r) => r.passed).length}/${results.length} test cases passed`
        );
      }
    } catch (error: any) {
      setOutput(`Error: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'easy':
        return Colors.success;
      case 'medium':
        return Colors.warning;
      case 'hard':
        return Colors.error;
      default:
        return Colors.text.secondary;
    }
  };

  return (
    <ScrollView
    contentContainerStyle={styles.scrollContent}
    showsVerticalScrollIndicator={false}
    >
    {/* Problem Header */}
    <View style={styles.problemHeader}>
    <View style={styles.problemTitleRow}>
    <Text style={styles.problemTitle}>{problem.title}</Text>
    <View
    style={[
      styles.difficultyBadge,
      { backgroundColor: getDifficultyColor(problem.difficulty) },
    ]}
    >
    <Text style={styles.difficultyText}>
    {problem.difficulty.toUpperCase()}
    </Text>
    </View>
    </View>
    <View style={styles.problemMeta}>
    <Text style={styles.metaText}>💻 {problem.topic}</Text>
    <Text style={styles.metaText}>⏱️ {formatTime(timer)}</Text>
    </View>
    </View>

    {/* Problem Description */}
    <View style={styles.section}>
    <Text style={styles.sectionTitle}>Description</Text>
    <Text style={styles.descriptionText}>{problem.description}</Text>
    </View>

    {/* Examples */}
    {problem.examples && problem.examples.length > 0 && (
      <View style={styles.section}>
      <Text style={styles.sectionTitle}>Examples</Text>
      {problem.examples.map((example, index) => (
        <View key={index} style={styles.exampleCard}>
        <Text style={styles.exampleLabel}>Example {index + 1}:</Text>
        <View style={styles.exampleContent}>
        <Text style={styles.exampleText}>
        <Text style={styles.exampleKey}>Input: </Text>
        {example.input}
        </Text>
        <Text style={styles.exampleText}>
        <Text style={styles.exampleKey}>Output: </Text>
        {example.output}
        </Text>
        {example.explanation && (
          <Text style={styles.exampleText}>
          <Text style={styles.exampleKey}>Explanation: </Text>
          {example.explanation}
          </Text>
        )}
        </View>
        </View>
      ))}
      </View>
    )}

    {/* Constraints */}
    {problem.constraints && (
      <View style={styles.section}>
      <Text style={styles.sectionTitle}>Constraints</Text>
      {problem.constraints.map((constraint, index) => (
        <Text key={index} style={styles.constraintText}>
        • {constraint}
        </Text>
      ))}
      </View>
    )}

    {/* Language Selector */}
    <View style={styles.section}>
    <Text style={styles.sectionTitle}>Language</Text>
    <View style={styles.languageSelector}>
    <LanguageButton
    language="python"
    label="Python"
    selected={language === 'python'}
    onPress={() => setLanguage('python')}
    />
    <LanguageButton
    language="javascript"
    label="JavaScript"
    selected={language === 'javascript'}
    onPress={() => setLanguage('javascript')}
    />
    <LanguageButton
    language="java"
    label="Java"
    selected={language === 'java'}
    onPress={() => setLanguage('java')}
    />
    <LanguageButton
    language="cpp"
    label="C++"
    selected={language === 'cpp'}
    onPress={() => setLanguage('cpp')}
    />
    </View>
    </View>

    {/* Code Editor */}
    <View style={styles.section}>
    <Text style={styles.sectionTitle}>Your Solution</Text>
    <View style={styles.editorContainer}>
    <TextInput
    style={styles.codeEditor}
    value={code}
    onChangeText={setCode}
    multiline
    placeholder="Write your code here..."
    placeholderTextColor={Colors.text.tertiary}
    textAlignVertical="top"
    autoCapitalize="none"
    autoCorrect={false}
    spellCheck={false}
    />
    </View>
    </View>

    {/* Action Buttons */}
    <View style={styles.actionButtons}>
    <TouchableOpacity
    style={[styles.runButton, isRunning && styles.buttonDisabled]}
    onPress={handleRunCode}
    disabled={isRunning}
    >
    <Text style={styles.runButtonText}>
    {isRunning ? '⏳ Running...' : '▶️ Run Code'}
    </Text>
    </TouchableOpacity>
    <TouchableOpacity
    style={[styles.submitButton, isRunning && styles.buttonDisabled]}
    onPress={handleSubmit}
    disabled={isRunning}
    >
    <LinearGradient colors={Gradients.green} style={styles.submitGradient}>
    <Text style={styles.submitButtonText}>
    {isRunning ? '⏳ Testing...' : '✓ Submit'}
    </Text>
    </LinearGradient>
    </TouchableOpacity>
    </View>

    {/* Output */}
    {output && !showTestResults && (
      <View style={styles.section}>
      <Text style={styles.sectionTitle}>Output</Text>
      <View style={styles.outputContainer}>
      <Text style={styles.outputText}>{output}</Text>
      </View>
      </View>
    )}

    {/* Test Results */}
    {showTestResults && (
      <View style={styles.section}>
      <Text style={styles.sectionTitle}>Test Results</Text>
      {testResults.map((result, index) => (
        <View
        key={index}
        style={[
          styles.testResultCard,
          {
            borderLeftColor: result.passed
            ? Colors.success
            : Colors.error,
          },
        ]}
        >
        <View style={styles.testResultHeader}>
        <Text style={styles.testResultTitle}>
        Test Case {index + 1}
        </Text>
        <Text
        style={[
          styles.testResultStatus,
          {
            color: result.passed ? Colors.success : Colors.error,
          },
        ]}
        >
        {result.passed ? '✓ PASSED' : '✗ FAILED'}
        </Text>
        </View>
        {!result.passed && (
          <>
          <Text style={styles.testResultText}>
          Expected: {result.expected}
          </Text>
          <Text style={styles.testResultText}>
          Got: {result.actual}
          </Text>
          </>
        )}
        </View>
      ))}
      </View>
    )}
    </ScrollView>
  );
}

// ==================== HISTORY TAB ====================

function HistoryTab() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await CodingService.getSolutionHistory();
      setHistory(data);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
    contentContainerStyle={styles.scrollContent}
    showsVerticalScrollIndicator={false}
    >
    {history.length > 0 ? (
      history.map((item) => (
        <View key={item.id} style={styles.historyCard}>
        <Text style={styles.historyTitle}>{item.problemTitle}</Text>
        <View style={styles.historyMeta}>
        <Text style={styles.historyMetaText}>
        {item.language.toUpperCase()}
        </Text>
        <Text style={styles.historyMetaText}>•</Text>
        <Text style={styles.historyMetaText}>
        {formatTime(item.timeSpent)}
        </Text>
        <Text style={styles.historyMetaText}>•</Text>
        <Text
        style={[
          styles.historyMetaText,
          { color: item.passed ? Colors.success : Colors.error },
        ]}
        >
        {item.passed ? 'Passed' : 'Failed'}
        </Text>
        </View>
        <Text style={styles.historyDate}>{item.date}</Text>
        </View>
      ))
    ) : (
      <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>📝</Text>
      <Text style={styles.emptyText}>No submission history</Text>
      <Text style={styles.emptySubtext}>
      Start solving problems to see your progress here
      </Text>
      </View>
    )}
    </ScrollView>
  );
}

// ==================== SUB COMPONENTS ====================

function TabButton({
  title,
  active,
  onPress,
  disabled = false,
}: {
  title: string;
  active: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
    style={[styles.tab, active && styles.activeTab]}
    onPress={onPress}
    disabled={disabled}
    >
    <Text style={[styles.tabText, active && styles.activeTabText]}>
    {title}
    </Text>
    </TouchableOpacity>
  );
}

function DifficultyChip({
  label,
  active,
  onPress,
  color = Colors.primary,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  color?: string;
}) {
  return (
    <TouchableOpacity
    style={[
      styles.chip,
      active && { ...styles.activeChip, backgroundColor: color },
    ]}
    onPress={onPress}
    >
    <Text style={[styles.chipText, active && styles.activeChipText]}>
    {label}
    </Text>
    </TouchableOpacity>
  );
}

function ProblemCard({
  problem,
  onPress,
}: {
  problem: CodingProblem;
  onPress: () => void;
}) {
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'easy':
        return Colors.success;
      case 'medium':
        return Colors.warning;
      case 'hard':
        return Colors.error;
      default:
        return Colors.text.secondary;
    }
  };

  return (
    <TouchableOpacity style={styles.problemCard} onPress={onPress}>
    <View style={styles.problemCardHeader}>
    <Text style={styles.problemCardTitle}>{problem.title}</Text>
    {problem.solved && <Text style={styles.solvedBadge}>✓</Text>}
    </View>
    <Text style={styles.problemCardTopic}>💡 {problem.topic}</Text>
    <View style={styles.problemCardFooter}>
    <View
    style={[
      styles.problemDifficultyBadge,
      { backgroundColor: getDifficultyColor(problem.difficulty) },
    ]}
    >
    <Text style={styles.problemDifficultyText}>
    {problem.difficulty}
    </Text>
    </View>
    {problem.acceptance && (
      <Text style={styles.acceptanceText}>
      {problem.acceptance}% acceptance
      </Text>
    )}
    </View>
    </TouchableOpacity>
  );
}

function LanguageButton({
  language,
  label,
  selected,
  onPress,
}: {
  language: string;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
    style={[styles.languageButton, selected && styles.languageButtonActive]}
    onPress={onPress}
    >
    <Text
    style={[
      styles.languageButtonText,
      selected && styles.languageButtonTextActive,
    ]}
    >
    {label}
    </Text>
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
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: Spacing.md,
  },
  backButton: {
    padding: Spacing.sm,
  },
  backIcon: {
    color: Colors.text.primary,
    fontSize: 24,
    fontWeight: '600',
  },
  backButtonText: {
    color: Colors.text.primary,
    fontSize: FontSizes.base,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  placeholder: {
    width: 60,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.overlay.medium,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  activeTabText: {
    color: Colors.text.primary,
  },
  scrollContent: {
    padding: Spacing.md,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  chip: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.overlay.medium,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  activeChip: {
    borderColor: 'transparent',
  },
  chipText: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  activeChipText: {
    color: Colors.text.primary,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
  },
  loadingText: {
    color: Colors.text.secondary,
    fontSize: FontSizes.base,
    marginTop: Spacing.md,
  },
  problemsList: {
    gap: Spacing.md,
  },
  problemCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  problemCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  problemCardTitle: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
    flex: 1,
  },
  solvedBadge: {
    fontSize: 18,
    color: Colors.success,
  },
  problemCardTopic: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  problemCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  problemDifficultyBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  problemDifficultyText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.text.primary,
    textTransform: 'uppercase',
  },
  acceptanceText: {
    fontSize: FontSizes.xs,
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
  problemHeader: {
    marginBottom: Spacing.lg,
  },
  problemTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  problemTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text.primary,
    flex: 1,
    marginRight: Spacing.md,
  },
  difficultyBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  problemMeta: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  metaText: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    fontWeight: '600',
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
  descriptionText: {
    fontSize: FontSizes.base,
    color: Colors.text.secondary,
    lineHeight: 24,
  },
  exampleCard: {
    backgroundColor: Colors.overlay.light,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  exampleLabel: {
    fontSize: FontSizes.sm,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  exampleContent: {
    gap: Spacing.xs,
  },
  exampleText: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  exampleKey: {
    fontWeight: '700',
    color: Colors.text.primary,
  },
  constraintText: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    lineHeight: 20,
    marginBottom: Spacing.xs,
  },
  languageSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  languageButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.overlay.medium,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  languageButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  languageButtonText: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  languageButtonTextActive: {
    color: Colors.text.primary,
  },
  editorContainer: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
    overflow: 'hidden',
  },
  codeEditor: {
    padding: Spacing.md,
    fontSize: FontSizes.sm,
    color: Colors.text.primary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    minHeight: 300,
    maxHeight: 500,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  runButton: {
    flex: 1,
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  runButtonText: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  submitButton: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  submitGradient: {
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  outputContainer: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  outputText: {
    fontSize: FontSizes.sm,
    color: Colors.text.primary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  testResultCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  testResultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  testResultTitle: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  testResultStatus: {
    fontSize: FontSizes.sm,
    fontWeight: '700',
  },
  testResultText: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginTop: Spacing.xs,
  },
  historyCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  historyTitle: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  historyMeta: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  historyMetaText: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  historyDate: {
    fontSize: FontSizes.xs,
    color: Colors.text.tertiary,
  },
});
