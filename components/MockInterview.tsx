import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

type Round = 'aptitude' | 'coding' | 'technical' | 'hr' | 'results';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

interface RoundData {
  name: string;
  icon: string;
  duration: number;
  questions: Question[];
}

const MOCK_DATA: Record<string, RoundData> = {
  aptitude: {
    name: 'Aptitude Test',
    icon: '🧮',
    duration: 20,
    questions: [
      {
        id: 1,
        question: 'If a train travels 120 km in 2 hours, what is its average speed?',
        options: ['50 km/h', '60 km/h', '70 km/h', '80 km/h'],
        correctAnswer: 1,
        explanation: 'Speed = Distance/Time = 120/2 = 60 km/h',
      },
      {
        id: 2,
        question: 'What is the next number in the sequence: 2, 6, 12, 20, 30, ?',
        options: ['40', '42', '44', '46'],
        correctAnswer: 1,
        explanation: 'Pattern: n(n+1) where n increases: 1×2=2, 2×3=6, 3×4=12, 4×5=20, 5×6=30, 6×7=42',
      },
      {
        id: 3,
        question: 'A person invests $5000 at 8% simple interest per year. What is the total amount after 3 years?',
        options: ['$6000', '$6200', '$6400', '$6800'],
        correctAnswer: 1,
        explanation: 'Simple Interest = (5000 × 8 × 3)/100 = $1200. Total = 5000 + 1200 = $6200',
      },
    ],
  },
  coding: {
    name: 'Coding Challenge',
    icon: '💻',
    duration: 45,
    questions: [
      {
        id: 1,
        question: 'What is the time complexity of binary search?',
        options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(n²)'],
        correctAnswer: 1,
        explanation: 'Binary search divides the search space in half each iteration, resulting in O(log n) complexity.',
      },
      {
        id: 2,
        question: 'Which data structure uses LIFO (Last In First Out) principle?',
        options: ['Queue', 'Stack', 'Tree', 'Graph'],
        correctAnswer: 1,
        explanation: 'Stack follows LIFO principle where the last element added is the first to be removed.',
      },
      {
        id: 3,
        question: 'What is the output of: console.log(typeof null) in JavaScript?',
        options: ['null', 'undefined', 'object', 'number'],
        correctAnswer: 2,
        explanation: 'In JavaScript, typeof null returns "object" due to a historical bug in the language.',
      },
    ],
  },
  technical: {
    name: 'Technical Interview',
    icon: '⚙️',
    duration: 30,
    questions: [
      {
        id: 1,
        question: 'What is the difference between REST and GraphQL?',
        options: [
          'No difference',
          'REST uses multiple endpoints, GraphQL uses one endpoint',
          'GraphQL is older than REST',
          'REST is faster than GraphQL',
        ],
        correctAnswer: 1,
        explanation: 'REST uses multiple endpoints for different resources, while GraphQL uses a single endpoint with flexible queries.',
      },
      {
        id: 2,
        question: 'What is middleware in Express.js?',
        options: [
          'A database connection',
          'Functions that have access to request and response objects',
          'A type of server',
          'A routing method',
        ],
        correctAnswer: 1,
        explanation: 'Middleware functions in Express.js have access to the request, response objects and the next middleware function.',
      },
      {
        id: 3,
        question: 'What is the purpose of Docker?',
        options: [
          'To write code faster',
          'To containerize applications for consistent deployment',
          'To replace databases',
          'To create websites',
        ],
        correctAnswer: 1,
        explanation: 'Docker containerizes applications to ensure they run consistently across different environments.',
      },
    ],
  },
  hr: {
    name: 'HR Round',
    icon: '👥',
    duration: 15,
    questions: [
      {
        id: 1,
        question: 'How do you handle disagreements with team members?',
        options: [
          'Ignore them',
          'Discuss openly and find common ground',
          'Always agree with others',
          'Report to management immediately',
        ],
        correctAnswer: 1,
        explanation: 'Professional communication and finding common ground shows maturity and teamwork.',
      },
      {
        id: 2,
        question: 'Why do you want to work for this company?',
        options: [
          'Just for the salary',
          'Because of company culture and growth opportunities',
          'No particular reason',
          'It\'s close to home',
        ],
        correctAnswer: 1,
        explanation: 'Showing genuine interest in company culture and growth demonstrates commitment and alignment.',
      },
      {
        id: 3,
        question: 'How do you prioritize tasks when everything seems urgent?',
        options: [
          'Do whatever comes first',
          'Assess impact and urgency, then prioritize systematically',
          'Ask someone else to do it',
          'Work on easiest tasks first',
        ],
        correctAnswer: 1,
        explanation: 'Systematic prioritization based on impact and urgency shows strong organizational skills.',
      },
    ],
  },
};

export default function MockInterview({ onBack }: { onBack: () => void }) {
  const [currentRound, setCurrentRound] = useState<Round | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    if (currentRound && currentRound !== 'results' && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [currentRound, timeLeft]);

  const startRound = (round: Round) => {
    setCurrentRound(round);
    setCurrentQuestionIndex(0);
    setShowExplanation(false);
    if (round !== 'results') {
      setTimeLeft(MOCK_DATA[round].duration * 60);
    }
  };

  const selectAnswer = (answerIndex: number) => {
    if (!currentRound || currentRound === 'results') return;

    const roundAnswers = answers[currentRound] || [];
    roundAnswers[currentQuestionIndex] = answerIndex;
    setAnswers({ ...answers, [currentRound]: roundAnswers });
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (!currentRound || currentRound === 'results') return;

    const questions = MOCK_DATA[currentRound].questions;
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setShowExplanation(false);
    } else {
      // Round completed
      Alert.alert(
        'Round Complete!',
        `You've completed the ${MOCK_DATA[currentRound].name}`,
        [{ text: 'OK', onPress: () => setCurrentRound(null) }]
      );
    }
  };

  const calculateScore = () => {
    let totalCorrect = 0;
    let totalQuestions = 0;

    Object.keys(answers).forEach((round) => {
      const roundData = MOCK_DATA[round];
      const roundAnswers = answers[round];

      roundData.questions.forEach((question, index) => {
        totalQuestions++;
        if (roundAnswers[index] === question.correctAnswer) {
          totalCorrect++;
        }
      });
    });

    return {
      score: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
      correct: totalCorrect,
      total: totalQuestions,
    };
  };

  const showResults = () => {
    setCurrentRound('results');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Results Screen
  if (currentRound === 'results') {
    const { score, correct, total } = calculateScore();
    const completedRounds = Object.keys(answers).length;

    return (
      <View style={styles.container}>
        <LinearGradient colors={['#0F172A', '#1E293B']} style={styles.gradient}>
          <ScrollView contentContainerStyle={styles.resultsContainer}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>Interview Complete! 🎉</Text>
              <Text style={styles.resultsSubtitle}>Here's your performance summary</Text>
            </View>

            {/* Score Card */}
            <LinearGradient
              colors={['#8B5CF6', '#7C3AED']}
              style={styles.scoreCard}
            >
              <Text style={styles.scoreLabel}>Overall Score</Text>
              <Text style={styles.scoreValue}>{score}%</Text>
              <Text style={styles.scoreDetails}>
                {correct} correct out of {total} questions
              </Text>
            </LinearGradient>

            {/* Round Breakdown */}
            <View style={styles.breakdownContainer}>
              <Text style={styles.sectionTitle}>Round Breakdown</Text>
              {Object.keys(answers).map((round) => {
                const roundData = MOCK_DATA[round];
                const roundAnswers = answers[round];
                let correctCount = 0;

                roundData.questions.forEach((q, i) => {
                  if (roundAnswers[i] === q.correctAnswer) correctCount++;
                });

                const roundScore = Math.round((correctCount / roundData.questions.length) * 100);

                return (
                  <View key={round} style={styles.roundResult}>
                    <Text style={styles.roundIcon}>{roundData.icon}</Text>
                    <View style={styles.roundInfo}>
                      <Text style={styles.roundName}>{roundData.name}</Text>
                      <Text style={styles.roundScore}>
                        {correctCount}/{roundData.questions.length} • {roundScore}%
                      </Text>
                    </View>
                    <View style={[
                      styles.roundBadge,
                      roundScore >= 70 ? styles.passedBadge : styles.failedBadge
                    ]}>
                      <Text style={styles.roundBadgeText}>
                        {roundScore >= 70 ? 'PASSED' : 'NEEDS IMPROVEMENT'}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Recommendations */}
            <View style={styles.recommendationsContainer}>
              <Text style={styles.sectionTitle}>Recommendations</Text>
              {score < 50 && (
                <View style={styles.recommendation}>
                  <Text style={styles.recommendationIcon}>📚</Text>
                  <Text style={styles.recommendationText}>
                    Focus on fundamentals. Review basic concepts in data structures and algorithms.
                  </Text>
                </View>
              )}
              {score >= 50 && score < 70 && (
                <View style={styles.recommendation}>
                  <Text style={styles.recommendationIcon}>💪</Text>
                  <Text style={styles.recommendationText}>
                    Good foundation! Practice more coding problems and work on time management.
                  </Text>
                </View>
              )}
              {score >= 70 && score < 90 && (
                <View style={styles.recommendation}>
                  <Text style={styles.recommendationIcon}>🎯</Text>
                  <Text style={styles.recommendationText}>
                    Great performance! Fine-tune your system design and behavioral interview skills.
                  </Text>
                </View>
              )}
              {score >= 90 && (
                <View style={styles.recommendation}>
                  <Text style={styles.recommendationIcon}>🌟</Text>
                  <Text style={styles.recommendationText}>
                    Excellent! You're interview-ready. Keep practicing to maintain your edge.
                  </Text>
                </View>
              )}
            </View>

            <TouchableOpacity style={styles.doneButton} onPress={onBack}>
              <Text style={styles.doneButtonText}>Back to Home</Text>
            </TouchableOpacity>
          </ScrollView>
        </LinearGradient>
      </View>
    );
  }

  // Question Screen
  if (currentRound && currentRound !== 'results') {
    const roundData = MOCK_DATA[currentRound];
    const question = roundData.questions[currentQuestionIndex];
    const selectedAnswer = answers[currentRound]?.[currentQuestionIndex];

    return (
      <View style={styles.container}>
        <LinearGradient colors={['#0F172A', '#1E293B']} style={styles.gradient}>
          {/* Header */}
          <View style={styles.questionHeader}>
            <TouchableOpacity onPress={() => setCurrentRound(null)} style={styles.backButton}>
              <Text style={styles.backButtonText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.roundTitle}>{roundData.name}</Text>
            <View style={styles.timerContainer}>
              <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
            </View>
          </View>

          {/* Progress */}
          <View style={styles.questionProgress}>
            <Text style={styles.questionNumber}>
              Question {currentQuestionIndex + 1} of {roundData.questions.length}
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${((currentQuestionIndex + 1) / roundData.questions.length) * 100}%` },
                ]}
              />
            </View>
          </View>

          <ScrollView style={styles.questionContent}>
            {/* Question */}
            <View style={styles.questionCard}>
              <Text style={styles.questionText}>{question.question}</Text>
            </View>

            {/* Options */}
            <View style={styles.optionsContainer}>
              {question.options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const isCorrect = index === question.correctAnswer;
                const showCorrect = showExplanation && isCorrect;
                const showWrong = showExplanation && isSelected && !isCorrect;

                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.optionButton,
                      isSelected && styles.selectedOption,
                      showCorrect && styles.correctOption,
                      showWrong && styles.wrongOption,
                    ]}
                    onPress={() => selectAnswer(index)}
                    disabled={showExplanation}
                  >
                    <View style={styles.optionContent}>
                      <View style={[
                        styles.optionCircle,
                        isSelected && styles.selectedCircle,
                        showCorrect && styles.correctCircle,
                        showWrong && styles.wrongCircle,
                      ]}>
                        {showCorrect && <Text style={styles.checkmark}>✓</Text>}
                        {showWrong && <Text style={styles.crossmark}>✗</Text>}
                      </View>
                      <Text style={[
                        styles.optionText,
                        isSelected && styles.selectedOptionText,
                      ]}>
                        {option}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Explanation */}
            {showExplanation && question.explanation && (
              <View style={styles.explanationCard}>
                <Text style={styles.explanationTitle}>Explanation</Text>
                <Text style={styles.explanationText}>{question.explanation}</Text>
              </View>
            )}
          </ScrollView>

          {/* Next Button */}
          {showExplanation && (
            <View style={styles.nextButtonContainer}>
              <TouchableOpacity style={styles.nextButton} onPress={nextQuestion}>
                <Text style={styles.nextButtonText}>
                  {currentQuestionIndex < roundData.questions.length - 1 ? 'Next Question' : 'Finish Round'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </LinearGradient>
      </View>
    );
  }

  // Round Selection Screen
  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0F172A', '#1E293B']} style={styles.gradient}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mock Interview</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.roundsContainer}>
          <Text style={styles.instructionsTitle}>Select a Round to Begin</Text>
          <Text style={styles.instructionsText}>
            Complete all rounds for a comprehensive evaluation
          </Text>

          {/* Round Cards */}
          {(Object.keys(MOCK_DATA) as Array<keyof typeof MOCK_DATA>).map((roundKey) => {
            const round = MOCK_DATA[roundKey];
            const isCompleted = answers[roundKey]?.length === round.questions.length;

            return (
              <TouchableOpacity
                key={roundKey}
                onPress={() => startRound(roundKey as Round)}
                activeOpacity={0.9}
              >
                <View style={styles.roundCard}>
                  <View style={styles.roundCardHeader}>
                    <Text style={styles.roundIcon}>{round.icon}</Text>
                    <View style={styles.roundCardInfo}>
                      <Text style={styles.roundCardTitle}>{round.name}</Text>
                      <Text style={styles.roundCardMeta}>
                        {round.questions.length} Questions • {round.duration} min
                      </Text>
                    </View>
                    {isCompleted && (
                      <View style={styles.completedBadge}>
                        <Text style={styles.completedBadgeText}>✓</Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}

          {/* View Results Button */}
          {Object.keys(answers).length > 0 && (
            <TouchableOpacity style={styles.resultsButton} onPress={showResults}>
              <Text style={styles.resultsButtonText}>View Results & Feedback</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#8B5CF6',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  placeholder: {
    width: 60,
  },
  roundsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  instructionsTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  instructionsText: {
    fontSize: 16,
    color: '#94A3B8',
    marginBottom: 24,
  },
  roundCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  roundCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roundIcon: {
    fontSize: 40,
    marginRight: 16,
  },
  roundCardInfo: {
    flex: 1,
  },
  roundCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  roundCardMeta: {
    fontSize: 14,
    color: '#94A3B8',
  },
  completedBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedBadgeText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  resultsButton: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 20,
  },
  resultsButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
  },
  roundTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  timerContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  timerText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '700',
  },
  questionProgress: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  questionNumber: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 3,
  },
  questionContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  questionCard: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    lineHeight: 26,
  },
  optionsContainer: {
    gap: 12,
    marginBottom: 20,
  },
  optionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  selectedOption: {
    borderColor: '#8B5CF6',
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  correctOption: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  wrongOption: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCircle: {
    borderColor: '#8B5CF6',
    backgroundColor: '#8B5CF6',
  },
  correctCircle: {
    borderColor: '#10B981',
    backgroundColor: '#10B981',
  },
  wrongCircle: {
    borderColor: '#EF4444',
    backgroundColor: '#EF4444',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  crossmark: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  optionText: {
    fontSize: 16,
    color: '#FFFFFF',
    flex: 1,
  },
  selectedOptionText: {
    fontWeight: '600',
  },
  explanationCard: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    marginBottom: 20,
  },
  explanationTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#3B82F6',
    marginBottom: 8,
  },
  explanationText: {
    fontSize: 15,
    color: '#FFFFFF',
    lineHeight: 22,
  },
  nextButtonContainer: {
    padding: 20,
  },
  nextButton: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  resultsContainer: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  resultsHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  resultsTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  resultsSubtitle: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
  },
  scoreCard: {
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    marginBottom: 30,
  },
  scoreLabel: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
    marginBottom: 8,
  },
  scoreValue: {
    fontSize: 72,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  scoreDetails: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  breakdownContainer: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  roundResult: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  roundInfo: {
    flex: 1,
    marginLeft: 12,
  },
  roundName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  roundScore: {
    fontSize: 14,
    color: '#94A3B8',
  },
  roundBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  passedBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  failedBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  roundBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  recommendationsContainer: {
    marginBottom: 30,
  },
  recommendation: {
    flexDirection: 'row',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  recommendationIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  recommendationText: {
    flex: 1,
    fontSize: 15,
    color: '#FFFFFF',
    lineHeight: 22,
  },
  doneButton: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
