import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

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
};

const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
const BorderRadius = { sm: 4, md: 8, lg: 12, xl: 16, round: 999 };
const FontSizes = { xs: 10, sm: 12, base: 14, md: 16, lg: 18, xl: 20 };

interface AptitudeQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: string;
}

interface AptitudeRoundScreenProps {
  questions: AptitudeQuestion[];
  onComplete: (score: number, total: number, correct: number) => void;
  onExit: () => void;
}

export default function AptitudeRoundScreen({ questions, onComplete, onExit }: AptitudeRoundScreenProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [timeLeft, setTimeLeft] = useState(30 * 60);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<{ correct: number; wrong: number; unanswered: number }>({
    correct: 0,
    wrong: 0,
    unanswered: 0,
  });
  const [finalScore, setFinalScore] = useState({ score: 0, total: 0, correct: 0 });

  const timerRef = useRef<NodeJS.Timeout>();

  const [selectedQuestions] = useState(() => {
    const shuffled = [...questions].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(8, questions.length));
  });

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSelectAnswer = (answerIndex: number) => {
    if (!showResults) {
      setSelectedAnswers({ ...selectedAnswers, [currentQuestionIndex]: answerIndex });
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < selectedQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = () => {
    console.log('🔍 SUBMIT: handleSubmit called');

    if (timerRef.current) {
      clearInterval(timerRef.current);
      console.log('⏱️ SUBMIT: Timer cleared');
    }

    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    selectedQuestions.forEach((question, index) => {
      const selectedAnswer = selectedAnswers[index];
      if (selectedAnswer === undefined) {
        unanswered++;
      } else if (selectedAnswer === question.correctAnswer) {
        correct++;
      } else {
        wrong++;
      }
    });

    const score = (correct / selectedQuestions.length) * 100;

    console.log('📊 SUBMIT: Results', { correct, wrong, unanswered, score });

    setResults({ correct, wrong, unanswered });
    setFinalScore({ score, total: selectedQuestions.length, correct });

    console.log('💾 SUBMIT: Setting showResults = true');
    setShowResults(true);
    console.log('✅ SUBMIT: Complete');
  };

  const handleContinue = () => {
    console.log('🚀 CONTINUE: Called with', finalScore);
    onComplete(finalScore.score, finalScore.total, finalScore.correct);
    console.log('✅ CONTINUE: onComplete executed');
  };

  const handleSubmitPress = () => {
    console.log('🎯 BUTTON: Submit pressed');

    const answeredCount = Object.keys(selectedAnswers).length;

    Alert.alert(
      'Submit Test?',
      `Answered: ${answeredCount}/${selectedQuestions.length}\n\nSubmit now?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Submit', onPress: handleSubmit },
      ]
    );
  };

  const currentQuestion = selectedQuestions[currentQuestionIndex];
  const selectedAnswer = selectedAnswers[currentQuestionIndex];

  console.log('🔄 RENDER: showResults =', showResults);

  if (showResults) {
    console.log('📺 Rendering RESULTS screen');

    return (
      <View style={styles.container}>
      <LinearGradient colors={Gradients.primary} style={styles.gradient}>
      <ScrollView contentContainerStyle={styles.resultsContainer}>
      <Text style={styles.resultsTitle}>Test Complete! 🎉</Text>

      <View style={styles.scoreCard}>
      <Text style={styles.scoreValue}>
      {results.correct}/{selectedQuestions.length}
      </Text>
      <Text style={styles.scoreLabel}>Correct Answers</Text>
      <Text style={styles.scorePercentage}>
      {((results.correct / selectedQuestions.length) * 100).toFixed(1)}%
      </Text>
      </View>

      <View style={styles.resultStats}>
      <View style={[styles.resultStat, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
      <Text style={styles.resultStatValue}>{results.correct}</Text>
      <Text style={[styles.resultStatLabel, { color: Colors.success }]}>Correct</Text>
      </View>
      <View style={[styles.resultStat, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
      <Text style={styles.resultStatValue}>{results.wrong}</Text>
      <Text style={[styles.resultStatLabel, { color: Colors.error }]}>Wrong</Text>
      </View>
      <View style={[styles.resultStat, { backgroundColor: 'rgba(148, 163, 184, 0.1)' }]}>
      <Text style={styles.resultStatValue}>{results.unanswered}</Text>
      <Text style={[styles.resultStatLabel, { color: Colors.text.secondary }]}>Skipped</Text>
      </View>
      </View>

      <View style={styles.answersReview}>
      <Text style={styles.reviewTitle}>Review Answers</Text>
      {selectedQuestions.map((question, index) => {
        const userAnswer = selectedAnswers[index];
        const isCorrect = userAnswer === question.correctAnswer;
        const wasAnswered = userAnswer !== undefined;

        return (
          <View key={question.id} style={styles.reviewCard}>
          <View style={styles.reviewHeader}>
          <Text style={styles.reviewQuestionNumber}>Q{index + 1}</Text>
          <Text style={[styles.reviewStatus, { color: wasAnswered ? (isCorrect ? Colors.success : Colors.error) : Colors.text.secondary }]}>
          {wasAnswered ? (isCorrect ? '✓' : '✗') : 'Skipped'}
          </Text>
          </View>
          <Text style={styles.reviewQuestion}>{question.question}</Text>
          {wasAnswered && (
            <Text style={styles.reviewYourAnswer}>
            Your: {question.options[userAnswer]}
            </Text>
          )}
          <Text style={styles.reviewCorrectAnswer}>
          Answer: {question.options[question.correctAnswer]}
          </Text>
          </View>
        );
      })}
      </View>

      <TouchableOpacity
      onPress={handleContinue}
      style={styles.continueButton}
      >
      <LinearGradient colors={Gradients.blue} style={styles.continueGradient}>
      <Text style={styles.continueButtonText}>Continue to Coding Round →</Text>
      </LinearGradient>
      </TouchableOpacity>
      </ScrollView>
      </LinearGradient>
      </View>
    );
  }

  console.log('📺 Rendering TEST screen');

  return (
    <View style={styles.container}>
    <LinearGradient colors={Gradients.primary} style={styles.gradient}>
    <View style={styles.header}>
    <TouchableOpacity onPress={() => {
      Alert.alert('Exit?', 'Progress will be lost.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Exit', onPress: onExit, style: 'destructive' },
      ]);
    }} style={styles.backButton}>
    <Text style={styles.backIcon}>←</Text>
    </TouchableOpacity>
    <View style={styles.headerCenter}>
    <Text style={styles.headerTitle}>Aptitude Test</Text>
    <Text style={styles.headerSubtitle}>
    {Object.keys(selectedAnswers).length}/{selectedQuestions.length} Answered
    </Text>
    </View>
    <TouchableOpacity
    style={styles.submitButton}
    onPress={handleSubmit}
    >
    <Text style={styles.submitButtonText}>SUBMIT</Text>
    </TouchableOpacity>
    </View>

    <View style={styles.timerBar}>
    <Text style={styles.timerText}>⏱️ {formatTime(timeLeft)}</Text>
    </View>

    <View style={styles.progressBar}>
    <View
    style={[styles.progressFill, { width: `${((currentQuestionIndex + 1) / selectedQuestions.length) * 100}%` }]}
    />
    </View>

    <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    style={styles.questionNav}
    contentContainerStyle={{ paddingHorizontal: Spacing.md }}
    >
    {selectedQuestions.map((_, index) => {
      const isAnswered = selectedAnswers[index] !== undefined;
      const isCurrent = index === currentQuestionIndex;

      return (
        <TouchableOpacity
        key={index}
        style={[
          styles.questionNavButton,
          isCurrent && styles.questionNavButtonActive,
          isAnswered && !isCurrent && styles.questionNavButtonAnswered,
        ]}
        onPress={() => setCurrentQuestionIndex(index)}
        >
        <Text style={[styles.questionNavText, (isCurrent || isAnswered) && styles.questionNavTextActive]}>
        {index + 1}
        </Text>
        </TouchableOpacity>
      );
    })}
    </ScrollView>

    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
    <View style={styles.questionCard}>
    <Text style={styles.categoryBadge}>{currentQuestion.category}</Text>
    <Text style={styles.questionNumber}>Question {currentQuestionIndex + 1}</Text>
    <Text style={styles.questionText}>{currentQuestion.question}</Text>

    <View style={styles.optionsContainer}>
    {currentQuestion.options.map((option, index) => (
      <TouchableOpacity
      key={index}
      style={[styles.optionButton, selectedAnswer === index && styles.optionButtonSelected]}
      onPress={() => handleSelectAnswer(index)}
      activeOpacity={0.7}
      >
      <View style={[styles.optionRadio, selectedAnswer === index && styles.optionRadioSelected]}>
      {selectedAnswer === index && <View style={styles.optionRadioInner} />}
      </View>
      <Text style={[styles.optionText, selectedAnswer === index && styles.optionTextSelected]}>
      {option}
      </Text>
      </TouchableOpacity>
    ))}
    </View>
    </View>
    </ScrollView>

    <View style={styles.footer}>
    <TouchableOpacity
    style={[styles.navButton, currentQuestionIndex === 0 && styles.navButtonDisabled]}
    onPress={handlePrevious}
    disabled={currentQuestionIndex === 0}
    >
    <Text style={styles.navButtonText}>← Prev</Text>
    </TouchableOpacity>

    <TouchableOpacity
    style={[styles.navButton, currentQuestionIndex === selectedQuestions.length - 1 && styles.navButtonDisabled]}
    onPress={handleNext}
    disabled={currentQuestionIndex === selectedQuestions.length - 1}
    >
    <Text style={styles.navButtonText}>Next →</Text>
    </TouchableOpacity>
    </View>
    </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background.primary },
  gradient: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
  submitButton: {
    backgroundColor: Colors.success,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: BorderRadius.lg,
  },
  submitButtonText: {
    fontSize: FontSizes.base,
    fontWeight: '800',
    color: Colors.text.primary,
  },
  timerBar: {
    backgroundColor: Colors.overlay.medium,
    paddingVertical: Spacing.sm,
    marginHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    alignItems: 'center',
  },
  timerText: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.warning },
  progressBar: {
    height: 4,
    backgroundColor: Colors.overlay.medium,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  progressFill: { height: '100%', backgroundColor: Colors.primary },
  questionNav: { maxHeight: 60, paddingVertical: Spacing.md },
  questionNavButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.overlay.medium,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  questionNavButtonActive: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
  },
  questionNavButtonAnswered: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                                 borderColor: Colors.success,
  },
  questionNavText: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text.secondary },
  questionNavTextActive: { color: Colors.text.primary },
  content: { flex: 1, paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
  questionCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.light,
    marginBottom: Spacing.md,
  },
  categoryBadge: {
    fontSize: FontSizes.xs,
    fontWeight: '700',
    color: Colors.primary,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                 paddingHorizontal: Spacing.sm,
                                 paddingVertical: 4,
                                 borderRadius: BorderRadius.sm,
                                 alignSelf: 'flex-start',
                                 marginBottom: Spacing.sm,
  },
  questionNumber: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  questionText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
    lineHeight: 24,
  },
  optionsContainer: { gap: Spacing.md },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionButtonSelected: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  optionRadio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.text.secondary,
    marginRight: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionRadioSelected: { borderColor: Colors.primary },
  optionRadioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.primary },
  optionText: { flex: 1, fontSize: FontSizes.base, color: Colors.text.secondary, lineHeight: 22 },
  optionTextSelected: { color: Colors.text.primary, fontWeight: '600' },
  footer: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.background.secondary,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  navButton: {
    flex: 1,
    backgroundColor: Colors.overlay.medium,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  navButtonDisabled: { opacity: 0.3 },
  navButtonText: { fontSize: FontSizes.base, fontWeight: '700', color: Colors.text.primary },
  resultsContainer: { padding: Spacing.lg, paddingTop: 60 },
  resultsTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  scoreCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  scoreValue: { fontSize: 64, fontWeight: '800', color: Colors.primary },
  scoreLabel: { fontSize: FontSizes.md, color: Colors.text.secondary, marginVertical: Spacing.sm },
  scorePercentage: { fontSize: 32, fontWeight: '700', color: Colors.text.primary },
  resultStats: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  resultStat: { flex: 1, padding: Spacing.md, borderRadius: BorderRadius.lg, alignItems: 'center' },
  resultStatValue: { fontSize: 32, fontWeight: '800', color: Colors.text.primary },
  resultStatLabel: { fontSize: FontSizes.sm, fontWeight: '600', marginTop: Spacing.xs },
  answersReview: { marginBottom: Spacing.lg },
  reviewTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  reviewCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  reviewQuestionNumber: { fontSize: FontSizes.sm, fontWeight: '700', color: Colors.text.secondary },
  reviewStatus: { fontSize: FontSizes.sm, fontWeight: '700' },
  reviewQuestion: {
    fontSize: FontSizes.base,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    lineHeight: 22,
  },
  reviewYourAnswer: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  reviewCorrectAnswer: {
    fontSize: FontSizes.sm,
    color: Colors.success,
    fontWeight: '600',
  },
  continueButton: { borderRadius: BorderRadius.lg, overflow: 'hidden' },
  continueGradient: { paddingVertical: 16, alignItems: 'center' },
  continueButtonText: { fontSize: FontSizes.lg, fontWeight: '800', color: Colors.text.primary },
});
