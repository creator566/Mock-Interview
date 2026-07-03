import AsyncStorage from '@react-native-async-storage/async-storage';
import { CodingProblem, TestCase, CodeSubmission } from '../types';
import { STORAGE_KEYS } from '../constants';
import { safeJsonParse, generateId } from '../utils/helpers';

// ==================== JUDGE0 API CONFIGURATION ====================

// Free Judge0 API endpoints
const JUDGE0_API_URL = 'https://judge0-ce.p.rapidapi.com';
const RAPIDAPI_KEY = 'YOUR_RAPIDAPI_KEY'; // Get free key from rapidapi.com
const RAPIDAPI_HOST = 'judge0-ce.p.rapidapi.com';

// Alternative: Self-hosted Judge0 (no API key needed)
// const JUDGE0_API_URL = 'https://api.judge0.com';

// Language IDs for Judge0
const LANGUAGE_IDS: Record<string, number> = {
  python: 71,      // Python 3
  javascript: 63,  // JavaScript (Node.js)
  java: 62,        // Java
  cpp: 54,         // C++ 17
  c: 50,           // C
  csharp: 51,      // C#
  ruby: 72,        // Ruby
  go: 60,          // Go
  rust: 73,        // Rust
  kotlin: 78,      // Kotlin
  swift: 83,       // Swift
};

// ==================== CODE EXECUTION SERVICE ====================

export const CodeExecutionService = {
  /**
   * Execute code with Judge0 API
   */
  async executeCode(
    code: string,
    language: string,
    input: string = ''
  ): Promise<{ output?: string; error?: string; status: string }> {
    try {
      const languageId = LANGUAGE_IDS[language];
      if (!languageId) {
        throw new Error(`Unsupported language: ${language}`);
      }

//       // Submit code for execution
//       const submission = await this.submitCode(code, languageId, input);
//
//       // Wait for result
//       const result = await this.getSubmissionResult(submission.token);

      return await this.mockExecuteCode(code, language, input);
      // return {
      //   output: result.stdout || result.compile_output,
      //   error: result.stderr || result.compile_output,
      //   status: result.status.description,
      // };
    } catch (error: any) {
      console.error('Code execution error:', error);
      return {
        error: error.message || 'Execution failed',
        status: 'Error',
      };
    }
  },

  /**
   * Submit code to Judge0
   */
  async submitCode(
    code: string,
    languageId: number,
    stdin: string = ''
  ): Promise<{ token: string }> {
    const response = await fetch(`${JUDGE0_API_URL}/submissions?wait=false`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST,
      },
      body: JSON.stringify({
        source_code: btoa(code), // Base64 encode
        language_id: languageId,
        stdin: btoa(stdin),
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Submission failed');
    }

    return await response.json();
  },

  /**
   * Get submission result from Judge0
   */
  async getSubmissionResult(token: string, maxAttempts: number = 10): Promise<any> {
    for (let i = 0; i < maxAttempts; i++) {
      const response = await fetch(
        `${JUDGE0_API_URL}/submissions/${token}?base64_encoded=true`,
        {
          headers: {
            'X-RapidAPI-Key': RAPIDAPI_KEY,
            'X-RapidAPI-Host': RAPIDAPI_HOST,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to get submission result');
      }

      const result = await response.json();

      // Status 1 = In Queue, 2 = Processing
      if (result.status.id > 2) {
        // Decode base64 output
        if (result.stdout) result.stdout = atob(result.stdout);
        if (result.stderr) result.stderr = atob(result.stderr);
        if (result.compile_output) result.compile_output = atob(result.compile_output);
        
        return result;
      }

      // Wait before next attempt
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    throw new Error('Execution timeout');
  },

  /**
   * Run test cases
   */
  async runTestCases(
    code: string,
    language: string,
    testCases: TestCase[]
  ): Promise<Array<{ passed: boolean; expected: string; actual: string }>> {
    const results = [];

    for (const testCase of testCases) {
      try {
        const result = await this.executeCode(code, language, testCase.input);
        
        const actual = (result.output || '').trim();
        const expected = testCase.output.trim();
        const passed = actual === expected;

        results.push({
          passed,
          expected,
          actual: actual || result.error || 'No output',
        });
      } catch (error: any) {
        results.push({
          passed: false,
          expected: testCase.output,
          actual: error.message,
        });
      }
    }

    return results;
  },

  /**
   * Alternative: Mock execution for testing without API key
   */
  async mockExecuteCode(
    code: string,
    language: string,
    input: string = ''
  ): Promise<{ output?: string; error?: string; status: string }> {
    // Simple mock - replace with actual API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    // Simulate execution
    return {
      output: 'Mock output: Hello World!',
      status: 'Accepted',
    };
  },
};

// ==================== CODING SERVICE (EXTENDED) ====================

export const CodingService = {
  /**
   * Get coding problems
   */
  async getProblems(): Promise<CodingProblem[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CODING_PROBLEMS);
      if (data) {
        return safeJsonParse(data, this.getDefaultProblems());
      }
      
      // Initialize with default problems
      const problems = this.getDefaultProblems();
      await this.saveProblems(problems);
      return problems;
    } catch (error) {
      console.error('Error getting problems:', error);
      return this.getDefaultProblems();
    }
  },

  /**
   * Save problems
   */
  async saveProblems(problems: CodingProblem[]): Promise<boolean> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.CODING_PROBLEMS,
        JSON.stringify(problems)
      );
      return true;
    } catch (error) {
      console.error('Error saving problems:', error);
      return false;
    }
  },

  /**
   * Save solution
   */
  async saveSolution(submission: {
    problemId: string;
    code: string;
    language: string;
    timeSpent: number;
    passed: boolean;
  }): Promise<boolean> {
    try {
      // Update problem status
      const problems = await this.getProblems();
      const problemIndex = problems.findIndex((p) => p.id === submission.problemId);
      
      if (problemIndex !== -1) {
        problems[problemIndex].solved = submission.passed;
        problems[problemIndex].attemptCount += 1;
        problems[problemIndex].lastAttemptDate = new Date();
        
        if (submission.passed) {
          problems[problemIndex].solution = submission.code;
          problems[problemIndex].timeSpent = submission.timeSpent;
        }
        
        await this.saveProblems(problems);
      }

      // Save to history
      const history = await this.getSolutionHistory();
      const historyEntry: CodeSubmission = {
        id: generateId(),
        problemId: submission.problemId,
        problemTitle: problems[problemIndex]?.title || 'Unknown',
        code: submission.code,
        language: submission.language,
        timeSpent: submission.timeSpent,
        passed: submission.passed,
        date: new Date().toISOString(),
      };
      
      history.unshift(historyEntry);
      await AsyncStorage.setItem(
        STORAGE_KEYS.CODING_HISTORY,
        JSON.stringify(history.slice(0, 100)) // Keep last 100
      );

      // Update coding progress
      await this.updateProgress(problems);

      return true;
    } catch (error) {
      console.error('Error saving solution:', error);
      return false;
    }
  },

  /**
   * Get solution history
   */
  async getSolutionHistory(): Promise<CodeSubmission[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CODING_HISTORY);
      return data ? safeJsonParse(data, []) : [];
    } catch (error) {
      console.error('Error getting history:', error);
      return [];
    }
  },

  /**
   * Update coding progress
   */
  async updateProgress(problems: CodingProblem[]): Promise<void> {
    const solved = problems.filter((p) => p.solved);
    const easyCount = solved.filter((p) => p.difficulty === 'easy').length;
    const mediumCount = solved.filter((p) => p.difficulty === 'medium').length;
    const hardCount = solved.filter((p) => p.difficulty === 'hard').length;

    // Calculate topic-wise progress
    const topicWiseProgress: Record<string, number> = {};
    solved.forEach((p) => {
      topicWiseProgress[p.topic] = (topicWiseProgress[p.topic] || 0) + 1;
    });

    // Calculate streak (simplified)
    const recentDates = solved
      .filter((p) => p.lastAttemptDate)
      .map((p) => new Date(p.lastAttemptDate!))
      .sort((a, b) => b.getTime() - a.getTime());

    const progress = {
      totalSolved: solved.length,
      easyCount,
      mediumCount,
      hardCount,
      topicWiseProgress,
      streak: recentDates.length > 0 ? 1 : 0, // Simplified
      averageTimePerProblem: solved.length > 0
        ? solved.reduce((sum, p) => sum + (p.timeSpent || 0), 0) / solved.length
        : 0,
    };

    await AsyncStorage.setItem(
      STORAGE_KEYS.CODING_PROGRESS,
      JSON.stringify(progress)
    );
  },

  /**
   * Get default problems (curated list)
   */
  getDefaultProblems(): CodingProblem[] {
    return [
      {
        id: '1',
        title: 'Two Sum',
        difficulty: 'easy',
        topic: 'Arrays',
        description:
          'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.',
        examples: [
          {
            input: 'nums = [2,7,11,15], target = 9',
            output: '[0,1]',
            explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
          },
          {
            input: 'nums = [3,2,4], target = 6',
            output: '[1,2]',
          },
        ],
        constraints: [
          '2 <= nums.length <= 10^4',
          '-10^9 <= nums[i] <= 10^9',
          '-10^9 <= target <= 10^9',
          'Only one valid answer exists.',
        ],
        testCases: [
          { input: '2 7 11 15\n9', output: '0 1' },
          { input: '3 2 4\n6', output: '1 2' },
          { input: '3 3\n6', output: '0 1' },
        ],
        starterCode: '# Write your solution here\ndef two_sum(nums, target):\n    pass',
        sampleInput: '2 7 11 15\n9',
        solved: false,
        attemptCount: 0,
        platforms: ['LeetCode'],
        acceptance: 49.5,
      },
      {
        id: '2',
        title: 'Reverse String',
        difficulty: 'easy',
        topic: 'Strings',
        description:
          'Write a function that reverses a string. The input string is given as an array of characters s.\n\nYou must do this by modifying the input array in-place with O(1) extra memory.',
        examples: [
          {
            input: 's = ["h","e","l","l","o"]',
            output: '["o","l","l","e","h"]',
          },
          {
            input: 's = ["H","a","n","n","a","h"]',
            output: '["h","a","n","n","a","H"]',
          },
        ],
        constraints: [
          '1 <= s.length <= 10^5',
          's[i] is a printable ascii character.',
        ],
        testCases: [
          { input: 'hello', output: 'olleh' },
          { input: 'Hannah', output: 'hannaH' },
          { input: 'a', output: 'a' },
        ],
        starterCode: '# Write your solution here\ndef reverse_string(s):\n    pass',
        sampleInput: 'hello',
        solved: false,
        attemptCount: 0,
        platforms: ['LeetCode'],
        acceptance: 76.8,
      },
      {
        id: '3',
        title: 'Valid Palindrome',
        difficulty: 'easy',
        topic: 'Strings',
        description:
          'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.\n\nGiven a string s, return true if it is a palindrome, or false otherwise.',
        examples: [
          {
            input: 's = "A man, a plan, a canal: Panama"',
            output: 'true',
            explanation: '"amanaplanacanalpanama" is a palindrome.',
          },
          {
            input: 's = "race a car"',
            output: 'false',
            explanation: '"raceacar" is not a palindrome.',
          },
        ],
        constraints: ['1 <= s.length <= 2 * 10^5'],
        testCases: [
          { input: 'A man, a plan, a canal: Panama', output: 'true' },
          { input: 'race a car', output: 'false' },
          { input: ' ', output: 'true' },
        ],
        starterCode: '# Write your solution here\ndef is_palindrome(s):\n    pass',
        sampleInput: 'A man, a plan, a canal: Panama',
        solved: false,
        attemptCount: 0,
        platforms: ['LeetCode'],
        acceptance: 44.2,
      },
      {
        id: '4',
        title: 'Maximum Subarray',
        difficulty: 'medium',
        topic: 'Dynamic Programming',
        description:
          "Given an integer array nums, find the subarray with the largest sum, and return its sum.",
        examples: [
          {
            input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]',
            output: '6',
            explanation: 'The subarray [4,-1,2,1] has the largest sum 6.',
          },
          {
            input: 'nums = [1]',
            output: '1',
          },
        ],
        constraints: [
          '1 <= nums.length <= 10^5',
          '-10^4 <= nums[i] <= 10^4',
        ],
        testCases: [
          { input: '-2 1 -3 4 -1 2 1 -5 4', output: '6' },
          { input: '1', output: '1' },
          { input: '5 4 -1 7 8', output: '23' },
        ],
        starterCode: '# Write your solution here\ndef max_subarray(nums):\n    pass',
        sampleInput: '-2 1 -3 4 -1 2 1 -5 4',
        solved: false,
        attemptCount: 0,
        platforms: ['LeetCode'],
        acceptance: 50.1,
      },
      {
        id: '5',
        title: 'Climbing Stairs',
        difficulty: 'easy',
        topic: 'Dynamic Programming',
        description:
          'You are climbing a staircase. It takes n steps to reach the top.\n\nEach time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
        examples: [
          {
            input: 'n = 2',
            output: '2',
            explanation: 'There are two ways to climb to the top: 1+1 or 2',
          },
          {
            input: 'n = 3',
            output: '3',
            explanation: 'There are three ways: 1+1+1, 1+2, or 2+1',
          },
        ],
        constraints: ['1 <= n <= 45'],
        testCases: [
          { input: '2', output: '2' },
          { input: '3', output: '3' },
          { input: '5', output: '8' },
        ],
        starterCode: '# Write your solution here\ndef climb_stairs(n):\n    pass',
        sampleInput: '3',
        solved: false,
        attemptCount: 0,
        platforms: ['LeetCode'],
        acceptance: 52.3,
      },
      {
        id: '6',
        title: 'Binary Search',
        difficulty: 'easy',
        topic: 'Binary Search',
        description:
          'Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, then return its index. Otherwise, return -1.\n\nYou must write an algorithm with O(log n) runtime complexity.',
        examples: [
          {
            input: 'nums = [-1,0,3,5,9,12], target = 9',
            output: '4',
            explanation: '9 exists in nums and its index is 4',
          },
          {
            input: 'nums = [-1,0,3,5,9,12], target = 2',
            output: '-1',
            explanation: '2 does not exist in nums so return -1',
          },
        ],
        constraints: [
          '1 <= nums.length <= 10^4',
          '-10^4 < nums[i], target < 10^4',
          'All the integers in nums are unique.',
          'nums is sorted in ascending order.',
        ],
        testCases: [
          { input: '-1 0 3 5 9 12\n9', output: '4' },
          { input: '-1 0 3 5 9 12\n2', output: '-1' },
          { input: '5\n5', output: '0' },
        ],
        starterCode: '# Write your solution here\ndef binary_search(nums, target):\n    pass',
        sampleInput: '-1 0 3 5 9 12\n9',
        solved: false,
        attemptCount: 0,
        platforms: ['LeetCode'],
        acceptance: 56.7,
      },
      {
        id: '7',
        title: 'Merge Two Sorted Lists',
        difficulty: 'easy',
        topic: 'Linked Lists',
        description:
          'You are given the heads of two sorted linked lists list1 and list2.\n\nMerge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists.\n\nReturn the head of the merged linked list.',
        examples: [
          {
            input: 'list1 = [1,2,4], list2 = [1,3,4]',
            output: '[1,1,2,3,4,4]',
          },
          {
            input: 'list1 = [], list2 = []',
            output: '[]',
          },
        ],
        constraints: [
          'The number of nodes in both lists is in the range [0, 50].',
          '-100 <= Node.val <= 100',
        ],
        testCases: [
          { input: '1 2 4\n1 3 4', output: '1 1 2 3 4 4' },
          { input: '\n', output: '' },
          { input: '\n0', output: '0' },
        ],
        starterCode: '# Write your solution here\ndef merge_lists(list1, list2):\n    pass',
        sampleInput: '1 2 4\n1 3 4',
        solved: false,
        attemptCount: 0,
        platforms: ['LeetCode'],
        acceptance: 61.4,
      },
      {
        id: '8',
        title: 'Valid Parentheses',
        difficulty: 'easy',
        topic: 'Stacks',
        description:
          'Given a string s containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.',
        examples: [
          {
            input: 's = "()"',
            output: 'true',
          },
          {
            input: 's = "()[]{}"',
            output: 'true',
          },
          {
            input: 's = "(]"',
            output: 'false',
          },
        ],
        constraints: ['1 <= s.length <= 10^4'],
        testCases: [
          { input: '()', output: 'true' },
          { input: '()[]{}', output: 'true' },
          { input: '(]', output: 'false' },
          { input: '([)]', output: 'false' },
        ],
        starterCode: '# Write your solution here\ndef is_valid(s):\n    pass',
        sampleInput: '()',
        solved: false,
        attemptCount: 0,
        platforms: ['LeetCode'],
        acceptance: 40.8,
      },
      {
        id: '9',
        title: 'Best Time to Buy and Sell Stock',
        difficulty: 'easy',
        topic: 'Arrays',
        description:
          'You are given an array prices where prices[i] is the price of a given stock on the ith day.\n\nYou want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.\n\nReturn the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return 0.',
        examples: [
          {
            input: 'prices = [7,1,5,3,6,4]',
            output: '5',
            explanation: 'Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5.',
          },
          {
            input: 'prices = [7,6,4,3,1]',
            output: '0',
            explanation: 'No transactions are done and the max profit = 0.',
          },
        ],
        constraints: [
          '1 <= prices.length <= 10^5',
          '0 <= prices[i] <= 10^4',
        ],
        testCases: [
          { input: '7 1 5 3 6 4', output: '5' },
          { input: '7 6 4 3 1', output: '0' },
        ],
        starterCode: '# Write your solution here\ndef max_profit(prices):\n    pass',
        sampleInput: '7 1 5 3 6 4',
        solved: false,
        attemptCount: 0,
        platforms: ['LeetCode'],
        acceptance: 54.2,
      },
      {
        id: '10',
        title: 'Longest Substring Without Repeating Characters',
        difficulty: 'medium',
        topic: 'Sliding Window',
        description:
          'Given a string s, find the length of the longest substring without repeating characters.',
        examples: [
          {
            input: 's = "abcabcbb"',
            output: '3',
            explanation: 'The answer is "abc", with the length of 3.',
          },
          {
            input: 's = "bbbbb"',
            output: '1',
            explanation: 'The answer is "b", with the length of 1.',
          },
        ],
        constraints: [
          '0 <= s.length <= 5 * 10^4',
          's consists of English letters, digits, symbols and spaces.',
        ],
        testCases: [
          { input: 'abcabcbb', output: '3' },
          { input: 'bbbbb', output: '1' },
          { input: 'pwwkew', output: '3' },
        ],
        starterCode: '# Write your solution here\ndef length_of_longest_substring(s):\n    pass',
        sampleInput: 'abcabcbb',
        solved: false,
        attemptCount: 0,
        platforms: ['LeetCode'],
        acceptance: 33.8,
      },
    ];
  },
};
