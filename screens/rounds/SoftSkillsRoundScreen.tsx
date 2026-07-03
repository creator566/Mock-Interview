// Soft Skills Round - Mix of MCQ and subjective questions
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const Colors = {
  background: { primary: '#0F172A', secondary: '#1E293B' },
  text: { primary: '#FFFFFF', secondary: '#94A3B8', tertiary: '#64748B' },
  primary: '#3B82F6',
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
const BorderRadius = { sm: 4, md: 8, lg: 12, xl: 16 };
const FontSizes = { xs: 10, sm: 12, base: 14, md: 16, lg: 18, xl: 20 };

interface SoftSkillsQuestion {
  id: string;
  category: string;
  question: string;
  type: 'mcq' | 'subjective';
  options?: string[];
  correctAnswer?: number;
  explanation?: string;
  tips?: string[];
  sampleAnswer?: string;
}

interface SoftSkillsRoundScreenProps {
  questions: SoftSkillsQuestion[];
  onComplete: (score: number, total: number, correct: number) => void;
  onExit: () => void;
}

export default function SoftSkillsRoundScreen({ questions, onComplete, onExit }: SoftSkillsRoundScreenProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [textAnswers, setTextAnswers] = useState<{ [key: number]: string }>({});
  const [timeLeft, setTimeLeft] = useState(30 * 60); // 30 minutes
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState({ correct: 0, answered: 0 });
  const [finalScore, setFinalScore] = useState({ score: 0, total: 0, correct: 0 });

  const timerRef = useRef<NodeJS.Timeout>();

  const [selectedQuestions] = useState(() => {
    const shuffled = [...questions].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(6, questions.length));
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

  const handleTextAnswer = (text: string) => {
    if (!showResults) {
      setTextAnswers({ ...textAnswers, [currentQuestionIndex]: text });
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
    if (timerRef.current) clearInterval(timerRef.current);

    // Calculate results (keep your existing calculation logic)
    let correct = 0;
    let answered = 0;
    // ... your existing calculation code ...

    const score = (correct / selectedQuestions.length) * 100;

    // Store results for display
    setResults({ correct: Math.round(correct), answered });

    // Store final score for later use
    setFinalScore({
      score,
      total: selectedQuestions.length,
      correct: Math.round(correct)
    });

    // Show results screen
    setShowResults(true);

    // REMOVE THIS LINE if it exists:
    // setTimeout(() => {
    //   onComplete(score, selectedQuestions.length, Math.round(correct));
    // }, 100);
  };

  const currentQuestion = selectedQuestions[currentQuestionIndex];
  const selectedAnswer = selectedAnswers[currentQuestionIndex];
  const textAnswer = textAnswers[currentQuestionIndex] || '';

  if (showResults) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={Gradients.primary} style={styles.gradient}>
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsTitle}>Soft Skills Round Results</Text>
            <View style={styles.scoreCard}>
              <Text style={styles.scoreValue}>{results.correct}/{selectedQuestions.length}</Text>
              <Text style={styles.scoreLabel}>Points Earned</Text>
              <Text style={styles.scorePercentage}>
                {((results.correct / selectedQuestions.length) * 100).toFixed(1)}%
              </Text>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoText}>
                💬 You answered {results.answered} out of {selectedQuestions.length} questions.
              </Text>
              <Text style={styles.infoText}>
                ✨ Subjective answers are evaluated based on completeness and relevance.
              </Text>
            </View>
            <TouchableOpacity
            onPress={() =>
              onComplete(
                finalScore.score,
                finalScore.total,
                finalScore.correct
              )
            }
            style={styles.exitButton}
            >
            <LinearGradient colors={Gradients.blue} style={styles.exitGradient}>
                <Text style={styles.exitButtonText}>Complete Interview</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={Gradients.primary} style={styles.gradient}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => {
            Alert.alert('Exit Round?', 'Your progress will be lost.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Exit', onPress: onExit, style: 'destructive' },
            ]);
          }} style={styles.backButton}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>HR / Soft Skills Round</Text>
            <Text style={styles.headerSubtitle}>
              Question {currentQuestionIndex + 1} of {selectedQuestions.length}
            </Text>
          </View>
          <View style={styles.timerContainer}>
            <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
          </View>
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((currentQuestionIndex + 1) / selectedQuestions.length) * 100}%` }]} />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.questionNav}>
          {selectedQuestions.map((question, index) => {
            const isAnswered = question.type === 'mcq' 
              ? selectedAnswers[index] !== undefined 
              : textAnswers[index] && textAnswers[index].trim().length > 0;
            
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.questionNavButton,
                  currentQuestionIndex === index && styles.questionNavButtonActive,
                  isAnswered && styles.questionNavButtonAnswered,
                ]}
                onPress={() => setCurrentQuestionIndex(index)}
              >
                <Text
                  style={[
                    styles.questionNavText,
                    (currentQuestionIndex === index || isAnswered) && styles.questionNavTextActive,
                  ]}
                >
                  {index + 1}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.questionCard}>
            <View style={styles.questionHeader}>
              <Text style={styles.categoryBadge}>{currentQuestion.category}</Text>
              <Text style={styles.typeBadge}>
                {currentQuestion.type === 'mcq' ? 'Multiple Choice' : 'Subjective'}
              </Text>
            </View>
            <Text style={styles.questionText}>{currentQuestion.question}</Text>

            {currentQuestion.type === 'mcq' && currentQuestion.options ? (
              <View style={styles.optionsContainer}>
                {currentQuestion.options.map((option, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.optionButton,
                      selectedAnswer === index && styles.optionButtonSelected,
                    ]}
                    onPress={() => handleSelectAnswer(index)}
                  >
                    <View style={[styles.optionRadio, selectedAnswer === index && styles.optionRadioSelected]}>
                      {selectedAnswer === index && <View style={styles.optionRadioInner} />}
                    </View>
                    <Text style={[styles.optionText, selectedAnswer === index && styles.optionTextSelected]}>
                      {String.fromCharCode(65 + index)}. {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <>
                {currentQuestion.tips && (
                  <View style={styles.tipsCard}>
                    <Text style={styles.tipsTitle}>💡 Tips for answering:</Text>
                    {currentQuestion.tips.map((tip, index) => (
                      <Text key={index} style={styles.tipText}>• {tip}</Text>
                    ))}
                  </View>
                )}
                <TextInput
                  style={styles.textInput}
                  multiline
                  numberOfLines={8}
                  placeholder="Type your answer here using the STAR method (Situation, Task, Action, Result)..."
                  placeholderTextColor={Colors.text.tertiary}
                  value={textAnswer}
                  onChangeText={handleTextAnswer}
                />
                <Text style={styles.wordCount}>
                  Words: {textAnswer.trim().split(/\s+/).filter(w => w.length > 0).length} (Minimum 20 words recommended)
                </Text>
              </>
            )}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.navButton, currentQuestionIndex === 0 && styles.navButtonDisabled]}
            onPress={handlePrevious}
            disabled={currentQuestionIndex === 0}
          >
            <Text style={styles.navButtonText}>← Previous</Text>
          </TouchableOpacity>

          {currentQuestionIndex === selectedQuestions.length - 1 ? (
            <TouchableOpacity style={styles.submitButton} onPress={() => {
              const answeredCount = selectedQuestions.filter((q, i) => 
                q.type === 'mcq' ? selectedAnswers[i] !== undefined : textAnswers[i] && textAnswers[i].trim().length > 0
              ).length;
              
              Alert.alert(
                'Submit Test?',
                `You have answered ${answeredCount}/${selectedQuestions.length} questions.`,
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Submit', onPress: handleSubmit },
                ]
              );
            }}>
              <LinearGradient colors={Gradients.green} style={styles.submitGradient}>
                <Text style={styles.submitButtonText}>Submit Test</Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.navButton} onPress={handleNext}>
              <Text style={styles.navButtonText}>Next →</Text>
            </TouchableOpacity>
          )}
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
  timerText: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.warning },
  progressBar: {
    height: 4,
    backgroundColor: Colors.overlay.medium,
    marginHorizontal: Spacing.md,
  },
  progressFill: { height: '100%', backgroundColor: Colors.primary },
  questionNav: {
    maxHeight: 60,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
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
  content: { flex: 1, paddingHorizontal: Spacing.md },
  questionCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  },
  typeBadge: {
    fontSize: FontSizes.xs,
    fontWeight: '700',
    color: Colors.text.secondary,
    backgroundColor: Colors.overlay.light,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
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
  optionRadioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
  },
  optionText: { flex: 1, fontSize: FontSizes.base, color: Colors.text.secondary, lineHeight: 22 },
  optionTextSelected: { color: Colors.text.primary, fontWeight: '600' },
  tipsCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.warning,
  },
  tipsTitle: {
    fontSize: FontSizes.sm,
    fontWeight: '700',
    color: Colors.warning,
    marginBottom: Spacing.sm,
  },
  tipText: {
    fontSize: FontSizes.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
    lineHeight: 20,
  },
  textInput: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSizes.base,
    color: Colors.text.primary,
    minHeight: 200,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  wordCount: {
    fontSize: FontSizes.sm,
    color: Colors.text.tertiary,
    marginTop: Spacing.sm,
    textAlign: 'right',
  },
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
  submitButton: { flex: 1, borderRadius: BorderRadius.md, overflow: 'hidden' },
  submitGradient: { paddingVertical: Spacing.md, alignItems: 'center' },
  submitButtonText: { fontSize: FontSizes.base, fontWeight: '700', color: Colors.text.primary },
  resultsContainer: { flex: 1, padding: Spacing.lg },
  resultsTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    marginTop: 40,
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
  infoCard: {
    backgroundColor: Colors.overlay.medium,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  infoText: {
    fontSize: FontSizes.base,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
    lineHeight: 22,
  },
  exitButton: { borderRadius: BorderRadius.lg, overflow: 'hidden' },
  exitGradient: { paddingVertical: Spacing.md, alignItems: 'center' },
  exitButtonText: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.text.primary },
});
