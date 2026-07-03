import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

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
  green: ['#10B981', '#059669'],
  purple: ['#8B5CF6', '#7C3AED'],
};

const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
const BorderRadius = { sm: 4, md: 8, lg: 12, xl: 16 };
const FontSizes = { xs: 10, sm: 12, base: 14, md: 16, lg: 18, xl: 20 };

interface CodingProblem {
  id: string;
  title: string;
  difficulty: string;
  topics: string[];
  companies: string[];
  description: string;
  examples: Array<{
    input: string;
    output: string;
    explanation?: string;
  }>;
  constraints: string[];
  testCases: Array<{
    input: string;
    expectedOutput: string;
  }>;
  starterCode?: {
    javascript?: string;
    python?: string;
    java?: string;
    cpp?: string;
  };
}

interface CodingRoundScreenProps {
  problems: CodingProblem[];
  onComplete: (score: number, total: number, correct: number) => void;
  onExit: () => void;
}

type Language = 'javascript' | 'python' | 'java' | 'cpp';

export default function CodingRoundScreen({ problems, onComplete, onExit }: CodingRoundScreenProps) {
  const [selectedProblemIndex, setSelectedProblemIndex] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('javascript');
  const [code, setCode] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [testResults, setTestResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [problemsSolved, setProblemsSolved] = useState<Set<number>>(new Set());
  const [timer, setTimer] = useState(0);
  const [activeTab, setActiveTab] = useState<'problem' | 'output'>('problem');

  const timerRef = useRef<NodeJS.Timeout>();
  const editorRef = useRef<any>(null);

  // Select 2 random problems
  const [selectedProblems] = useState(() => {
    const shuffled = [...problems].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(2, problems.length));
  });

  const currentProblem = selectedProblems[selectedProblemIndex];

  const languages: { id: Language; name: string; icon: string }[] = [
    { id: 'javascript', name: 'JavaScript', icon: 'JS' },
    { id: 'python', name: 'Python', icon: 'PY' },
    { id: 'cpp', name: 'C++', icon: 'C++' },
    { id: 'java', name: 'Java', icon: 'JAVA' },
  ];

  useEffect(() => {
    // Start timer
    timerRef.current = setInterval(() => {
      setTimer((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    // Load starter code when problem or language changes
    const starterCode = currentProblem.starterCode?.[selectedLanguage] || getDefaultStarterCode(selectedLanguage);
    setCode(starterCode);
    setTestResults([]);
    setShowResults(false);
  }, [selectedProblemIndex, selectedLanguage]);

  const getDefaultStarterCode = (lang: Language): string => {
    switch (lang) {
      case 'javascript':
        return '// Write your solution here\nfunction solution() {\n    \n}';
      case 'python':
        return '# Write your solution here\ndef solution():\n    pass';
      case 'java':
        return '// Write your solution here\nclass Solution {\n    public void solution() {\n        \n    }\n}';
      case 'cpp':
        return '// Write your solution here\n#include <iostream>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}';
      default:
        return '';
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Simple local code execution (matching output)
  const executeCode = async () => {
    if (!code.trim()) {
      Alert.alert('Error', 'Please write some code first!');
      return;
    }

    setIsExecuting(true);
    setShowResults(true);
    setActiveTab('output');

    try {
      const results: any[] = [];

      for (const testCase of currentProblem.testCases) {
        // In a real implementation, you would execute the code here
        // For this mock, we'll simulate execution
        const passed = Math.random() > 0.3; // 70% pass rate for demo
        results.push({
          passed,
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: passed ? testCase.expectedOutput : 'Wrong output',
          executionTime: Math.random() * 100,
        });
      }

      setTestResults(results);

      const allPassed = results.every((r) => r.passed);
      if (allPassed) {
        setProblemsSolved((prev) => new Set([...prev, selectedProblemIndex]));
        Alert.alert(
          'Success! 🎉',
          `All test cases passed!\n\nTime: ${formatTime(timer)}`,
          [
            { text: 'Continue', style: 'cancel' },
            {
              text: selectedProblemIndex < selectedProblems.length - 1 ? 'Next Problem' : 'Submit Round',
              onPress: () => {
                if (selectedProblemIndex < selectedProblems.length - 1) {
                  setSelectedProblemIndex(selectedProblemIndex + 1);
                } else {
                  handleSubmitRound();
                }
              },
            },
          ]
        );
      }
    } catch (error: any) {
      Alert.alert('Execution Error', error.message);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSubmitRound = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    const totalProblems = selectedProblems.length;
    const solvedCount = problemsSolved.size;
    const score = (solvedCount / totalProblems) * 100;

    onComplete(score, totalProblems, solvedCount);
  };


  return (
    <View style={styles.container}>
      <LinearGradient colors={Gradients.primary} style={styles.gradient}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              Alert.alert('Exit Round?', 'Your progress will be lost.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Exit', onPress: onExit, style: 'destructive' },
              ]);
            }}
            style={styles.backButton}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Coding Round</Text>
            <Text style={styles.headerSubtitle}>
              Problem {selectedProblemIndex + 1} of {selectedProblems.length}
            </Text>
          </View>
          <View style={styles.timerContainer}>
            <Text style={styles.timerText}>⏱️ {formatTime(timer)}</Text>
          </View>
        </View>

        {/* Problem Selector */}
        <View style={styles.problemSelector}>
          {selectedProblems.map((problem, index) => (
            <TouchableOpacity
              key={problem.id}
              style={[
                styles.problemButton,
                selectedProblemIndex === index && styles.problemButtonActive,
                problemsSolved.has(index) && styles.problemButtonSolved,
              ]}
              onPress={() => setSelectedProblemIndex(index)}
            >
              <Text
                style={[
                  styles.problemButtonText,
                  (selectedProblemIndex === index || problemsSolved.has(index)) && styles.problemButtonTextActive,
                ]}
              >
                {problemsSolved.has(index) && '✓ '}
                {index + 1}. {problem.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Left Panel - Problem Description */}
          <View style={styles.leftPanel}>
            <View style={styles.tabBar}>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'problem' && styles.tabActive]}
                onPress={() => setActiveTab('problem')}
              >
                <Text style={[styles.tabText, activeTab === 'problem' && styles.tabTextActive]}>Problem</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'output' && styles.tabActive]}
                onPress={() => setActiveTab('output')}
              >
                <Text style={[styles.tabText, activeTab === 'output' && styles.tabTextActive]}>
                  Output {testResults.length > 0 && `(${testResults.filter((r) => r.passed).length}/${testResults.length})`}
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
              {activeTab === 'problem' ? (
                <ProblemDescription problem={currentProblem} />
              ) : (
                <OutputPanel results={testResults} isExecuting={isExecuting} />
              )}
            </ScrollView>
          </View>

          {/* Right Panel - Code Editor */}
          <View style={styles.rightPanel}>
            {/* Language Selector */}
            <View style={styles.editorHeader}>
              <Text style={styles.editorTitle}>Code Editor</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.languageSelector}>
                {languages.map((lang) => (
                  <TouchableOpacity
                    key={lang.id}
                    style={[styles.languageButton, selectedLanguage === lang.id && styles.languageButtonActive]}
                    onPress={() => setSelectedLanguage(lang.id)}
                  >
                    <Text
                      style={[
                        styles.languageText,
                        selectedLanguage === lang.id && styles.languageTextActive,
                      ]}
                    >
                      {lang.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Code Editor (Monaco Editor for web, TextInput for native) */}
            <View style={styles.editorContainer}>
              {Platform.OS === 'web' ? (
                // Use Monaco Editor on web
                <div style={{ height: '100%', width: '100%' }}>
                  <textarea
                    value={code}
                    onChange={(e: any) => setCode(e.target.value)}
                    style={{
                      width: '100%',
                      height: '100%',
                      backgroundColor: '#1E293B',
                      color: '#E2E8F0',
                      fontFamily: 'monospace',
                      fontSize: 14,
                      padding: 16,
                      border: 'none',
                      outline: 'none',
                      resize: 'none',
                    }}
                  />
                </div>
              ) : (
                <ScrollView style={styles.codeInputScroll}>
                  <Text style={styles.codeDisplay}>{code || 'Start coding...'}</Text>
                </ScrollView>
              )}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionBar}>
              <TouchableOpacity
                style={[styles.runButton, isExecuting && styles.buttonDisabled]}
                onPress={executeCode}
                disabled={isExecuting}
              >
                <Text style={styles.runButtonText}>{isExecuting ? 'Running...' : '▶ Run Code'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleSubmitRound}>
                <LinearGradient colors={Gradients.green} style={styles.submitGradient}>
                  <Text style={styles.submitButtonText}>✓ Submit Round</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

// ==================== PROBLEM DESCRIPTION COMPONENT ====================

function ProblemDescription({ problem }: { problem: CodingProblem }) {
  return (
    <View style={styles.problemContent}>
      <View style={styles.problemHeader}>
        <Text style={styles.problemTitle}>{problem.title}</Text>
        <Text
          style={[
            styles.difficultyBadge,
            {
              color:
                problem.difficulty === 'Easy'
                  ? Colors.success
                  : problem.difficulty === 'Medium'
                  ? Colors.warning
                  : Colors.error,
            },
          ]}
        >
          {problem.difficulty}
        </Text>
      </View>

      <View style={styles.topicsContainer}>
        {problem.topics.map((topic, index) => (
          <View key={index} style={styles.topicBadge}>
            <Text style={styles.topicText}>{topic}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Description</Text>
      <Text style={styles.problemDescription}>{problem.description}</Text>

      <Text style={styles.sectionTitle}>Examples</Text>
      {problem.examples.map((example, index) => (
        <View key={index} style={styles.exampleCard}>
          <Text style={styles.exampleTitle}>Example {index + 1}:</Text>
          <View style={styles.exampleContent}>
            <Text style={styles.exampleLabel}>Input:</Text>
            <Text style={styles.exampleCode}>{example.input}</Text>
            <Text style={styles.exampleLabel}>Output:</Text>
            <Text style={styles.exampleCode}>{example.output}</Text>
            {example.explanation && (
              <>
                <Text style={styles.exampleLabel}>Explanation:</Text>
                <Text style={styles.exampleText}>{example.explanation}</Text>
              </>
            )}
          </View>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Constraints</Text>
      {problem.constraints.map((constraint, index) => (
        <Text key={index} style={styles.constraintText}>
          • {constraint}
        </Text>
      ))}
    </View>
  );
}

// ==================== OUTPUT PANEL COMPONENT ====================

function OutputPanel({ results, isExecuting }: { results: any[]; isExecuting: boolean }) {
  if (isExecuting) {
    return (
      <View style={styles.outputLoading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.outputLoadingText}>Executing code...</Text>
      </View>
    );
  }

  if (results.length === 0) {
    return (
      <View style={styles.outputEmpty}>
        <Text style={styles.outputEmptyIcon}>💻</Text>
        <Text style={styles.outputEmptyText}>Run your code to see results</Text>
      </View>
    );
  }

  const passedCount = results.filter((r) => r.passed).length;

  return (
    <View style={styles.outputContent}>
      <View style={styles.outputSummary}>
        <Text style={styles.outputSummaryText}>
          Test Results: {passedCount}/{results.length} Passed
        </Text>
      </View>

      {results.map((result, index) => (
        <View
          key={index}
          style={[styles.testCaseCard, result.passed ? styles.testCasePass : styles.testCaseFail]}
        >
          <View style={styles.testCaseHeader}>
            <Text style={styles.testCaseTitle}>Test Case {index + 1}</Text>
            <Text style={[styles.testCaseTime, { color: result.passed ? Colors.success : Colors.error }]}>
              {result.passed ? '✓ Passed' : '✗ Failed'}
            </Text>
          </View>
          <View style={styles.testCaseBody}>
            <Text style={styles.testCaseLabel}>Input:</Text>
            <Text style={styles.testCaseValue}>{result.input}</Text>
            <Text style={styles.testCaseLabel}>Expected Output:</Text>
            <Text style={styles.testCaseValue}>{result.expectedOutput}</Text>
            <Text style={styles.testCaseLabel}>Your Output:</Text>
            <Text style={[styles.testCaseValue, !result.passed && styles.testCaseError]}>
              {result.actualOutput}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background.primary },
  gradient: { flex: 1 },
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
  backIcon: { fontSize: 20, color: Colors.text.primary },
  headerCenter: { flex: 1, marginHorizontal: Spacing.md },
  headerTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text.primary },
  headerSubtitle: { fontSize: FontSizes.sm, color: Colors.text.secondary },
  timerContainer: {
    backgroundColor: Colors.overlay.medium,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  timerText: { fontSize: FontSizes.base, fontWeight: '700', color: Colors.warning },
  problemSelector: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  problemButton: {
    flex: 1,
    backgroundColor: Colors.overlay.medium,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  problemButtonActive: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  problemButtonSolved: {
    borderColor: Colors.success,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  problemButtonText: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text.secondary, textAlign: 'center' },
  problemButtonTextActive: { color: Colors.text.primary },
  mainContent: { flex: 1, flexDirection: 'row' },
  leftPanel: {
    width: width * 0.4,
    backgroundColor: Colors.background.secondary,
    borderRightWidth: 1,
    borderRightColor: Colors.border.light,
  },
  rightPanel: { flex: 1, backgroundColor: Colors.background.primary },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text.secondary },
  tabTextActive: { color: Colors.primary },
  contentScroll: { flex: 1 },
  problemContent: { padding: Spacing.md },
  problemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  problemTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text.primary, flex: 1 },
  difficultyBadge: { fontSize: FontSizes.sm, fontWeight: '700' },
  topicsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  topicBadge: {
    backgroundColor: Colors.overlay.medium,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  topicText: { fontSize: FontSizes.xs, fontWeight: '600', color: Colors.primary },
  sectionTitle: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text.primary,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  problemDescription: { fontSize: FontSizes.base, color: Colors.text.secondary, lineHeight: 22, marginBottom: Spacing.md },
  exampleCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  exampleTitle: { fontSize: FontSizes.sm, fontWeight: '700', color: Colors.text.primary, marginBottom: Spacing.sm },
  exampleContent: { gap: Spacing.xs },
  exampleLabel: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text.secondary },
  exampleCode: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: FontSizes.sm,
    color: Colors.primary,
    backgroundColor: Colors.background.primary,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xs,
  },
  exampleText: { fontSize: FontSizes.sm, color: Colors.text.secondary, marginBottom: Spacing.xs },
  constraintText: { fontSize: FontSizes.sm, color: Colors.text.secondary, marginBottom: Spacing.xs, lineHeight: 20 },
  outputLoading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  outputLoadingText: { fontSize: FontSizes.base, color: Colors.text.secondary, marginTop: Spacing.md },
  outputEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  outputEmptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  outputEmptyText: { fontSize: FontSizes.base, color: Colors.text.secondary },
  outputContent: { padding: Spacing.md },
  outputSummary: {
    backgroundColor: Colors.overlay.medium,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  outputSummaryText: { fontSize: FontSizes.base, fontWeight: '700', color: Colors.text.primary, textAlign: 'center' },
  testCaseCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 2,
  },
  testCasePass: { backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: Colors.success },
  testCaseFail: { backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: Colors.error },
  testCaseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  testCaseTitle: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.text.primary },
  testCaseTime: { fontSize: FontSizes.sm, fontWeight: '600' },
  testCaseBody: { gap: Spacing.xs },
  testCaseLabel: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text.secondary },
  testCaseValue: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: FontSizes.sm,
    color: Colors.text.primary,
    backgroundColor: Colors.background.primary,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xs,
  },
  testCaseError: { color: Colors.error },
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  editorTitle: { fontSize: FontSizes.base, fontWeight: '700', color: Colors.text.primary },
  languageSelector: { flexDirection: 'row', gap: Spacing.sm },
  languageButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.overlay.medium,
    marginLeft: Spacing.sm,
  },
  languageButtonActive: { backgroundColor: Colors.primary },
  languageText: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text.secondary },
  languageTextActive: { color: Colors.text.primary },
  editorContainer: { flex: 1, backgroundColor: '#1E293B' },
  codeInputScroll: { flex: 1, padding: Spacing.md },
  codeDisplay: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: FontSizes.sm,
    color: Colors.text.primary,
    lineHeight: 20,
  },
  actionBar: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.background.secondary,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  runButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  runButtonText: { fontSize: FontSizes.base, fontWeight: '700', color: Colors.text.primary },
  submitButton: { flex: 1, borderRadius: BorderRadius.md, overflow: 'hidden' },
  submitGradient: { paddingVertical: Spacing.md, alignItems: 'center' },
  submitButtonText: { fontSize: FontSizes.base, fontWeight: '700', color: Colors.text.primary },
  buttonDisabled: { opacity: 0.5 },
});
