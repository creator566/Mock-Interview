import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MonacoEditor from '@monaco-editor/react';
import { CodingProblem } from '../types';
import { localCodeExecutionService, CodeSubmissionResult, TestCaseResult } from '../services/LocalCodeExecutionService';
import { Colors, Gradients, Spacing, BorderRadius, FontSizes } from '../constants';
import { formatTime } from '../utils/helpers';

const { width, height } = Dimensions.get('window');

interface CodingScreenProps {
  problem: CodingProblem;
  onSubmit: (result: CodeSubmissionResult) => void;
  onExit: () => void;
}

type Language = 'javascript' | 'python' | 'java' | 'cpp' | 'c';

export default function CodingScreen({ problem, onSubmit, onExit }: CodingScreenProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('javascript');
  const [code, setCode] = useState<string>('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResults, setExecutionResults] = useState<TestCaseResult[] | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [timer, setTimer] = useState(0);
  const [activeTab, setActiveTab] = useState<'problem' | 'output'>('problem');
  const [fontSize, setFontSize] = useState(14);

  const timerRef = useRef<NodeJS.Timeout>();
  const editorRef = useRef<any>(null);

  // Safety check: if problem is null, show error and exit
  if (!problem) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: Spacing.xl }]}>
      <Text style={[styles.outputEmptyIcon, { fontSize: 64 }]}>⚠️</Text>
      <Text style={[styles.outputEmptyText, { fontSize: FontSizes.lg, marginBottom: Spacing.lg }]}>
      Problem not found or not loaded
      </Text>
      <Text style={[styles.outputEmptyText, { marginBottom: Spacing.xl, textAlign: 'center' }]}>
      The coding problem data is missing. Please go back and try selecting a problem again.
      </Text>
      <TouchableOpacity onPress={onExit} style={[styles.runButton, { paddingHorizontal: Spacing.xl }]}>
      <Text style={styles.runButtonText}>← Go Back</Text>
      </TouchableOpacity>
      </View>
    );
  }

  const languages: { id: Language; name: string; icon: string }[] = [
    { id: 'javascript', name: 'JavaScript', icon: 'JS' },
    { id: 'python', name: 'Python', icon: 'PY' },
    { id: 'cpp', name: 'C++', icon: 'C++' },
    { id: 'c', name: 'C', icon: 'C' },
    { id: 'java', name: 'Java', icon: 'JAVA' },
  ];

  useEffect(() => {
    // Load language template
    const template = localCodeExecutionService.getLanguageTemplate(selectedLanguage, problem);
    setCode(template);

    // Start timer
    timerRef.current = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // Update code template when language changes
    const template = localCodeExecutionService.getLanguageTemplate(selectedLanguage, problem);
    setCode(template);
  }, [selectedLanguage]);

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;

    // Configure Monaco Editor
    monaco.editor.defineTheme('customDark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#1E293B',
        'editor.foreground': '#E2E8F0',
        'editorLineNumber.foreground': '#64748B',
        'editorCursor.foreground': '#3B82F6',
        'editor.selectionBackground': '#334155',
        'editor.lineHighlightBackground': '#334155',
      },
    });
    monaco.editor.setTheme('customDark');
  };

  const handleRunCode = async () => {
    if (!code.trim()) {
      Alert.alert('Error', 'Please write some code first!');
      return;
    }

    setIsExecuting(true);
    setShowResults(true);
    setActiveTab('output');

    try {
      const result = await localCodeExecutionService.executeCode(
        code,
        selectedLanguage,
        problem
      );

      setExecutionResults(result.testResults);

      if (result.allPassed) {
        Alert.alert(
          'Success! 🎉',
          `All ${result.totalTests} test cases passed!\nTime: ${formatTime(Math.floor(result.totalExecutionTime / 1000))}`,
                    [
                      { text: 'Continue', style: 'cancel' },
                    {
                      text: 'Submit',
                      onPress: () => {
                        onSubmit(result);
                      },
                    },
                    ]
        );
      }
    } catch (error: any) {
      Alert.alert('Execution Error', error.message);
      setExecutionResults([]);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSubmit = async () => {
    if (!executionResults || executionResults.length === 0) {
      Alert.alert('Info', 'Please run your code first before submitting.');
      return;
    }

    const passedCount = executionResults.filter(r => r.passed).length;
    const totalCount = executionResults.length;

    Alert.alert(
      'Submit Solution?',
      `You passed ${passedCount}/${totalCount} test cases.\nTime taken: ${formatTime(timer)}`,
                [
                  { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Submit',
                  onPress: () => {
                    const result: CodeSubmissionResult = {
                      allPassed: passedCount === totalCount,
                      totalTests: totalCount,
                      passedTests: passedCount,
                      failedTests: totalCount - passedCount,
                      testResults: executionResults,
                      totalExecutionTime: timer * 1000,
                    };
                    onSubmit(result);
                  },
                },
                ]
    );
  };

  const handleReset = () => {
    Alert.alert('Reset Code?', 'This will reset your code to the template.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          const template = localCodeExecutionService.getLanguageTemplate(selectedLanguage, problem);
          setCode(template);
          setExecutionResults(null);
          setShowResults(false);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
    {/* Header */}
    <LinearGradient colors={Gradients.primary} style={styles.header}>
    <View style={styles.headerTop}>
    <TouchableOpacity onPress={onExit} style={styles.backButton}>
    <Text style={styles.backIcon}>←</Text>
    </TouchableOpacity>
    <View style={styles.headerCenter}>
    <Text style={styles.problemTitle} numberOfLines={1}>
    {problem.title}
    </Text>
    <Text style={[
      styles.difficulty,
      { color: problem.difficulty === 'Easy' ? Colors.success :
        problem.difficulty === 'Medium' ? Colors.warning : Colors.error }
    ]}>
    {problem.difficulty}
    </Text>
    </View>
    <View style={styles.timerContainer}>
    <Text style={styles.timerIcon}>⏱️</Text>
    <Text style={styles.timerText}>{formatTime(timer)}</Text>
    </View>
    </View>

    {/* Language Selector */}
    <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    style={styles.languageScroll}
    contentContainerStyle={styles.languageContainer}
    >
    {languages.map((lang) => (
      <TouchableOpacity
      key={lang.id}
      style={[
        styles.languageButton,
        selectedLanguage === lang.id && styles.languageButtonActive,
      ]}
      onPress={() => setSelectedLanguage(lang.id)}
      >
      <Text style={styles.languageIcon}>{lang.icon}</Text>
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
    </LinearGradient>

    {/* Main Content */}
    <View style={styles.mainContent}>
    {/* Left Panel - Problem Description */}
    <View style={styles.leftPanel}>
    <View style={styles.tabBar}>
    <TouchableOpacity
    style={[styles.tab, activeTab === 'problem' && styles.tabActive]}
    onPress={() => setActiveTab('problem')}
    >
    <Text style={[styles.tabText, activeTab === 'problem' && styles.tabTextActive]}>
    Problem
    </Text>
    </TouchableOpacity>
    <TouchableOpacity
    style={[styles.tab, activeTab === 'output' && styles.tabActive]}
    onPress={() => setActiveTab('output')}
    >
    <Text style={[styles.tabText, activeTab === 'output' && styles.tabTextActive]}>
    Output {executionResults && `(${executionResults.filter(r => r.passed).length}/${executionResults.length})`}
    </Text>
    </TouchableOpacity>
    </View>

    <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
    {activeTab === 'problem' ? (
      <ProblemDescription problem={problem} />
    ) : (
      <OutputPanel results={executionResults} isExecuting={isExecuting} />
    )}
    </ScrollView>
    </View>

    {/* Right Panel - Code Editor */}
    <View style={styles.rightPanel}>
    <View style={styles.editorHeader}>
    <Text style={styles.editorTitle}>Code Editor</Text>
    <View style={styles.editorControls}>
    <TouchableOpacity
    style={styles.controlButton}
    onPress={() => setFontSize(Math.max(10, fontSize - 2))}
    >
    <Text style={styles.controlButtonText}>A-</Text>
    </TouchableOpacity>
    <TouchableOpacity
    style={styles.controlButton}
    onPress={() => setFontSize(Math.min(24, fontSize + 2))}
    >
    <Text style={styles.controlButtonText}>A+</Text>
    </TouchableOpacity>
    <TouchableOpacity style={styles.controlButton} onPress={handleReset}>
    <Text style={styles.controlButtonText}>↻</Text>
    </TouchableOpacity>
    </View>
    </View>

    {/* Monaco Editor */}
    <View style={styles.editorContainer}>
    <MonacoEditor
    height="100%"
    language={selectedLanguage === 'cpp' ? 'cpp' : selectedLanguage}
    value={code}
    onChange={(value) => setCode(value || '')}
    onMount={handleEditorDidMount}
    options={{
      fontSize,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      tabSize: 2,
      wordWrap: 'on',
      lineNumbers: 'on',
      renderLineHighlight: 'all',
      cursorBlinking: 'smooth',
      smoothScrolling: true,
      contextmenu: true,
      quickSuggestions: true,
      suggestOnTriggerCharacters: true,
    }}
    theme="customDark"
    />
    </View>

    {/* Action Buttons */}
    <View style={styles.actionBar}>
    <TouchableOpacity
    style={[styles.runButton, isExecuting && styles.buttonDisabled]}
    onPress={handleRunCode}
    disabled={isExecuting}
    >
    {isExecuting ? (
      <ActivityIndicator color="#fff" />
    ) : (
      <>
      <Text style={styles.runButtonIcon}>▶️</Text>
      <Text style={styles.runButtonText}>Run Code</Text>
      </>
    )}
    </TouchableOpacity>

    <TouchableOpacity
    style={[styles.submitButton, isExecuting && styles.buttonDisabled]}
    onPress={handleSubmit}
    disabled={isExecuting}
    >
    <LinearGradient colors={Gradients.green} style={styles.submitGradient}>
    <Text style={styles.submitButtonIcon}>✓</Text>
    <Text style={styles.submitButtonText}>Submit</Text>
    </LinearGradient>
    </TouchableOpacity>
    </View>
    </View>
    </View>
    </View>
  );
}

// ==================== SUB COMPONENTS ====================

function ProblemDescription({ problem }: { problem: CodingProblem }) {
  return (
    <View style={styles.problemContent}>
    <Text style={styles.sectionTitle}>Description</Text>
    <Text style={styles.problemDescription}>{problem.description}</Text>

    <Text style={styles.sectionTitle}>Examples</Text>
    {problem.examples.map((example, index) => (
      <View key={index} style={styles.exampleCard}>
      <Text style={styles.exampleTitle}>Example {index + 1}</Text>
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

    <Text style={styles.sectionTitle}>Topics</Text>
    <View style={styles.topicsContainer}>
    {problem.topics.map((topic, index) => (
      <View key={index} style={styles.topicBadge}>
      <Text style={styles.topicText}>{topic}</Text>
      </View>
    ))}
    </View>
    </View>
  );
}

function OutputPanel({
  results,
  isExecuting,
}: {
  results: TestCaseResult[] | null;
  isExecuting: boolean;
}) {
  if (isExecuting) {
    return (
      <View style={styles.outputLoading}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={styles.outputLoadingText}>Running test cases...</Text>
      </View>
    );
  }

  if (!results || results.length === 0) {
    return (
      <View style={styles.outputEmpty}>
      <Text style={styles.outputEmptyIcon}>📝</Text>
      <Text style={styles.outputEmptyText}>Run your code to see results</Text>
      </View>
    );
  }

  const passedCount = results.filter(r => r.passed).length;
  const totalCount = results.length;

  return (
    <View style={styles.outputContent}>
    <View style={styles.outputSummary}>
    <Text style={styles.outputSummaryText}>
    {passedCount === totalCount ? '✅ All tests passed!' : `⚠️ ${passedCount}/${totalCount} tests passed`}
    </Text>
    </View>

    {results.map((result, index) => (
      <View
      key={index}
      style={[
        styles.testCaseCard,
        result.passed ? styles.testCasePass : styles.testCaseFail,
      ]}
      >
      <View style={styles.testCaseHeader}>
      <Text style={styles.testCaseTitle}>
      {result.passed ? '✅' : '❌'} Test Case {index + 1}
      </Text>
      <Text style={styles.testCaseTime}>{result.executionTime}ms</Text>
      </View>

      <View style={styles.testCaseBody}>
      <Text style={styles.testCaseLabel}>Input:</Text>
      <Text style={styles.testCaseValue}>{result.input}</Text>

      <Text style={styles.testCaseLabel}>Expected:</Text>
      <Text style={styles.testCaseValue}>{result.expectedOutput}</Text>

      <Text style={styles.testCaseLabel}>Your Output:</Text>
      <Text
      style={[
        styles.testCaseValue,
        !result.passed && styles.testCaseError,
      ]}
      >
      {result.actualOutput || '(no output)'}
      </Text>

      {result.error && (
        <>
        <Text style={styles.testCaseLabel}>Error:</Text>
        <Text style={styles.testCaseError}>{result.error}</Text>
        </>
      )}
      </View>
      </View>
    ))}
    </View>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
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
    fontSize: 24,
    color: Colors.text.primary,
  },
  headerCenter: {
    flex: 1,
    marginHorizontal: Spacing.md,
  },
  problemTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  difficulty: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.overlay.medium,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  timerIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  timerText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  languageScroll: {
    marginTop: Spacing.sm,
  },
  languageContainer: {
    gap: Spacing.sm,
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.overlay.medium,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  languageButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primaryLight,
  },
  languageIcon: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text.secondary,
    marginRight: 4,
  },
  languageText: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  languageTextActive: {
    color: Colors.text.primary,
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  leftPanel: {
    width: width * 0.4,
    backgroundColor: Colors.background.secondary,
    borderRightWidth: 1,
    borderRightColor: Colors.border.light,
  },
  rightPanel: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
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
  tabActive: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  tabTextActive: {
    color: Colors.primary,
  },
  contentScroll: {
    flex: 1,
  },
  problemContent: {
    padding: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  problemDescription: {
    fontSize: FontSizes.base,
    color: Colors.text.secondary,
    lineHeight: 24,
  },
  exampleCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  exampleTitle: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  exampleContent: {
    gap: Spacing.xs,
  },
  exampleLabel: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  exampleCode: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: FontSizes.sm,
    color: Colors.primaryLight,
    backgroundColor: Colors.background.primary,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  exampleText: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  constraintText: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
    lineHeight: 20,
  },
  topicsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  topicBadge: {
    backgroundColor: Colors.overlay.medium,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  topicText: {
    fontSize: FontSizes.xs,
    fontWeight: '600',
    color: Colors.primary,
  },
  outputLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  outputLoadingText: {
    fontSize: FontSizes.base,
    color: Colors.text.secondary,
    marginTop: Spacing.md,
  },
  outputEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  outputEmptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  outputEmptyText: {
    fontSize: FontSizes.base,
    color: Colors.text.secondary,
  },
  outputContent: {
    padding: Spacing.md,
  },
  outputSummary: {
    backgroundColor: Colors.overlay.medium,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  outputSummaryText: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
    textAlign: 'center',
  },
  testCaseCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 2,
  },
  testCasePass: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                 borderColor: Colors.success,
  },
  testCaseFail: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                 borderColor: Colors.error,
  },
  testCaseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  testCaseTitle: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  testCaseTime: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
  },
  testCaseBody: {
    gap: Spacing.xs,
  },
  testCaseLabel: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  testCaseValue: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: FontSizes.sm,
    color: Colors.text.primary,
    backgroundColor: Colors.background.primary,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  testCaseError: {
    color: Colors.error,
  },
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  editorTitle: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  editorControls: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  controlButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.overlay.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlButtonText: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  editorContainer: {
    flex: 1,
    backgroundColor: '#1E293B',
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  runButtonIcon: {
    fontSize: 16,
  },
  runButtonText: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  submitButton: {
    flex: 1,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  submitButtonIcon: {
    fontSize: 16,
  },
  submitButtonText: {
    fontSize: FontSizes.base,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
