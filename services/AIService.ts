// AIService.ts - Offline AI text generation using Transformers.js
// This uses WebGPU/WASM for running models on device

import { pipeline, env } from '@xenova/transformers';

// Configure for React Native
env.allowLocalModels = true;
env.allowRemoteModels = true;
env.useBrowserCache = true;

class AIInterviewService {
  private generator: any = null;
  private isInitialized: boolean = false;
  private conversationHistory: Array<{ role: string; content: string }> = [];

  // Interview question templates
  private interviewQuestions = {
    technical: [
      "Tell me about your experience with mobile app development and the frameworks you've worked with.",
      "How do you approach debugging complex issues in React Native applications?",
      "Explain your understanding of state management in React Native.",
      "What performance optimization techniques do you use in mobile apps?",
      "How do you handle asynchronous operations in JavaScript?",
    ],
    hr: [
      "Tell me about yourself and your professional background.",
      "What motivated you to pursue a career in software development?",
      "Describe a challenging situation you faced in your previous role.",
      "What are your career goals for the next 3-5 years?",
      "How do you handle work-life balance in a demanding tech environment?",
    ],
    behavioral: [
      "Describe a time when you had to learn a new technology quickly.",
      "Tell me about a project where you had to collaborate with a difficult team member.",
      "How do you prioritize tasks when working on multiple projects?",
      "Share an example of when you had to make a difficult decision at work.",
      "Describe a situation where you had to give or receive constructive feedback.",
    ],
  };

  async initialize() {
    if (this.isInitialized) return;

    try {
      console.log('Initializing AI model...');
      
      // Use DistilGPT-2 for fast, lightweight text generation
      // Model will be downloaded on first use and cached
      this.generator = await pipeline(
        'text-generation',
        'Xenova/distilgpt2',
        { 
          quantized: true, // Use quantized version for smaller size
          progress_callback: (progress: any) => {
            if (progress.status === 'progress') {
              console.log(`Model download: ${progress.progress}%`);
            }
          }
        }
      );

      this.isInitialized = true;
      console.log('AI model initialized successfully');
    } catch (error) {
      console.error('Failed to initialize AI model:', error);
      throw error;
    }
  }

  async generateResponse(
    userMessage: string,
    interviewType: 'technical' | 'hr' | 'behavioral' = 'technical',
    currentQuestionIndex: number = 0
  ): Promise<string> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      // Add user message to history
      this.conversationHistory.push({
        role: 'user',
        content: userMessage,
      });

      // Build context for the AI
      const context = this.buildInterviewContext(
        userMessage,
        interviewType,
        currentQuestionIndex
      );

      // Generate response using the model
      const result = await this.generator(context, {
        max_new_tokens: 100,
        temperature: 0.7,
        top_k: 50,
        top_p: 0.9,
        repetition_penalty: 1.2,
        do_sample: true,
      });

      let aiResponse = result[0].generated_text;
      
      // Clean up the response
      aiResponse = this.cleanResponse(aiResponse, context);
      
      // Add AI response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: aiResponse,
      });

      return aiResponse;
    } catch (error) {
      console.error('Error generating AI response:', error);
      // Fallback to template-based response
      return this.getFallbackResponse(userMessage, interviewType);
    }
  }

  private buildInterviewContext(
    userMessage: string,
    interviewType: string,
    questionIndex: number
  ): string {
    const systemPrompt = `You are a professional interviewer conducting a ${interviewType} interview. 
Be encouraging, ask relevant follow-up questions, and provide constructive feedback. 
Keep responses concise and professional.`;

    // Build context from conversation history
    let context = systemPrompt + '\n\n';
    
    // Add last 3 exchanges for context (to keep it manageable)
    const recentHistory = this.conversationHistory.slice(-6);
    recentHistory.forEach((msg) => {
      context += `${msg.role === 'user' ? 'Candidate' : 'Interviewer'}: ${msg.content}\n`;
    });
    
    context += `Candidate: ${userMessage}\nInterviewer:`;
    
    return context;
  }

  private cleanResponse(response: string, context: string): string {
    // Remove the context from the response
    response = response.replace(context, '').trim();
    
    // Take only the first complete sentence or two
    const sentences = response.split(/[.!?]+/);
    let cleaned = sentences.slice(0, 2).join('. ').trim();
    
    if (cleaned && !cleaned.endsWith('.') && !cleaned.endsWith('?') && !cleaned.endsWith('!')) {
      cleaned += '.';
    }
    
    // Remove any incomplete thoughts
    if (cleaned.length < 10) {
      cleaned = sentences[0] + '.';
    }
    
    return cleaned || "That's interesting. Could you elaborate on that?";
  }

  private getFallbackResponse(userMessage: string, interviewType: string): string {
    const message = userMessage.toLowerCase();
    
    // Technical interview fallbacks
    if (interviewType === 'technical') {
      if (message.includes('react') || message.includes('component')) {
        return "Great! Can you explain how you handle state management in your React applications?";
      } else if (message.includes('javascript') || message.includes('typescript')) {
        return "Interesting approach. How do you ensure code quality and maintainability?";
      } else if (message.includes('api') || message.includes('backend')) {
        return "Good. How do you handle error scenarios and API failures?";
      } else {
        return "Thank you for that explanation. Can you provide a specific example from your experience?";
      }
    }
    
    // HR interview fallbacks
    if (interviewType === 'hr') {
      if (message.includes('team') || message.includes('collaborate')) {
        return "That's valuable. How do you handle disagreements within your team?";
      } else if (message.includes('challenge') || message.includes('difficult')) {
        return "I appreciate your honesty. What did you learn from that experience?";
      } else {
        return "Thank you for sharing. How do you think that experience has prepared you for this role?";
      }
    }
    
    // Behavioral interview fallbacks
    return "That's a good example. What would you do differently if you faced a similar situation again?";
  }

  getNextQuestion(
    interviewType: 'technical' | 'hr' | 'behavioral',
    currentIndex: number
  ): string {
    const questions = this.interviewQuestions[interviewType];
    return questions[currentIndex % questions.length];
  }

  generateFeedback(messageCount: number, avgMessageLength: number): string {
    let feedback = "Interview Performance Summary:\n\n";
    
    if (avgMessageLength > 200) {
      feedback += "✓ Excellent: Your responses were detailed and comprehensive.\n";
    } else if (avgMessageLength > 100) {
      feedback += "○ Good: Your responses showed adequate detail.\n";
    } else {
      feedback += "△ Improvement Needed: Try to provide more detailed responses.\n";
    }
    
    if (messageCount >= 5) {
      feedback += "✓ Good engagement throughout the interview.\n";
    }
    
    feedback += "\n📌 Recommendations:\n";
    feedback += "• Use the STAR method (Situation, Task, Action, Result)\n";
    feedback += "• Provide specific examples with metrics when possible\n";
    feedback += "• Show enthusiasm and ask thoughtful questions\n";
    feedback += "• Practice explaining technical concepts clearly";
    
    return feedback;
  }

  resetConversation() {
    this.conversationHistory = [];
  }

  getIsInitialized(): boolean {
    return this.isInitialized;
  }
}

export default new AIInterviewService();
