import { NativeModules, Platform } from 'react-native';
import { CodingProblem } from '../types';

const { CodeExecutorModule } = NativeModules;

export interface ExecutionResult {
  success: boolean;
  output: string;
  error?: string;
  executionTime: number;
  memoryUsed?: number;
}

export interface TestCaseResult {
  testCaseIndex: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  executionTime: number;
  error?: string;
}

export interface CodeSubmissionResult {
  allPassed: boolean;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  testResults: TestCaseResult[];
  totalExecutionTime: number;
}

/**
 * Service for executing code locally and matching outputs
 */
export class LocalCodeExecutionService {
  /**
   * Execute code with test cases
   */
  async executeCode(
    code: string,
    language: 'javascript' | 'python' | 'java' | 'cpp' | 'c',
    problem: CodingProblem
  ): Promise<CodeSubmissionResult> {
    try {
      // For React Native, we'll use a bridge to Node.js execution
      // In a real app, you'd implement this as a native module or use Expo
      
      const testResults: TestCaseResult[] = [];
      let passedTests = 0;
      let totalExecutionTime = 0;

      for (let i = 0; i < problem.examples.length; i++) {
        const example = problem.examples[i];
        const result = await this.runTestCase(
          code,
          language,
          example.input,
          example.output,
          i
        );

        testResults.push(result);
        totalExecutionTime += result.executionTime;

        if (result.passed) {
          passedTests++;
        }
      }

      return {
        allPassed: passedTests === problem.examples.length,
        totalTests: problem.examples.length,
        passedTests,
        failedTests: problem.examples.length - passedTests,
        testResults,
        totalExecutionTime,
      };
    } catch (error: any) {
      throw new Error(`Execution failed: ${error.message}`);
    }
  }

  /**
   * Run a single test case
   */
  private async runTestCase(
    code: string,
    language: string,
    input: string,
    expectedOutput: string,
    testCaseIndex: number
  ): Promise<TestCaseResult> {
    const startTime = Date.now();

    try {
      // This would call your native module or backend service
      const result = await this.executeCodeOnSystem(code, language, input);
      const executionTime = Date.now() - startTime;

      const normalizedActual = this.normalizeOutput(result.output);
      const normalizedExpected = this.normalizeOutput(expectedOutput);
      const passed = normalizedActual === normalizedExpected;

      return {
        testCaseIndex,
        input,
        expectedOutput,
        actualOutput: result.output,
        passed,
        executionTime,
        error: result.error,
      };
    } catch (error: any) {
      const executionTime = Date.now() - startTime;
      return {
        testCaseIndex,
        input,
        expectedOutput,
        actualOutput: '',
        passed: false,
        executionTime,
        error: error.message,
      };
    }
  }

  /**
   * Execute code on the system (this is where you'd call your native module)
   */
  private async executeCodeOnSystem(
    code: string,
    language: string,
    input: string
  ): Promise<ExecutionResult> {
    // For demonstration, using a mock implementation
    // In production, this would call your native module
    
    if (Platform.OS === 'web') {
      // For web, you can use WebAssembly or server-side execution
      return this.executeViaWebWorker(code, language, input);
    }

    // For native, call the native module
    try {
      const result = await CodeExecutorModule.executeCode(code, language, input);
      return result;
    } catch (error: any) {
      // Fallback to simulation for testing
      return this.simulateExecution(code, language, input);
    }
  }

  /**
   * Execute via Web Worker (for web platform)
   */
  private async executeViaWebWorker(
    code: string,
    language: string,
    input: string
  ): Promise<ExecutionResult> {
    return new Promise((resolve, reject) => {
      try {
        // For JavaScript execution in browser
        if (language === 'javascript') {
          const startTime = Date.now();
          
          // Create a safe execution context
          const wrappedCode = `
            const console = { log: () => {} }; // Disable console
            const input = ${JSON.stringify(input)};
            let output = '';
            const print = (val) => { output += val + '\\n'; };
            
            ${code}
            
            output;
          `;

          try {
            const result = eval(wrappedCode);
            const executionTime = Date.now() - startTime;

            resolve({
              success: true,
              output: String(result),
              executionTime,
            });
          } catch (error: any) {
            resolve({
              success: false,
              output: '',
              error: error.message,
              executionTime: Date.now() - startTime,
            });
          }
        } else {
          reject(new Error(`${language} execution not supported in browser`));
        }
      } catch (error: any) {
        reject(error);
      }
    });
  }

  /**
   * Simulate execution for testing (mock implementation)
   */
  private async simulateExecution(
    code: string,
    language: string,
    input: string
  ): Promise<ExecutionResult> {
    // This is a mock - replace with actual execution
    await new Promise(resolve => setTimeout(resolve, 100));

    return {
      success: true,
      output: 'Mock output',
      executionTime: 100,
    };
  }

  /**
   * Normalize output for comparison
   */
  private normalizeOutput(output: string): string {
    return output
      .trim()
      .replace(/\r\n/g, '\n')
      .replace(/\s+$/gm, '')
      .replace(/\n+$/, '');
  }

  /**
   * Check syntax without execution
   */
  async checkSyntax(
    code: string,
    language: string
  ): Promise<{ valid: boolean; error?: string }> {
    try {
      if (language === 'javascript') {
        // Quick syntax check for JavaScript
        new Function(code);
        return { valid: true };
      }

      // For other languages, would need native module
      return { valid: true };
    } catch (error: any) {
      return {
        valid: false,
        error: error.message,
      };
    }
  }

  /**
   * Get language template/boilerplate
   */
  getLanguageTemplate(language: string, problem?: CodingProblem): string {
    const templates: Record<string, string> = {
      javascript: `// JavaScript Solution
function solution(input) {
  // Your code here
  
  return result;
}

// Test
const input = ""; // Input will be provided
console.log(solution(input));
`,
      python: `# Python Solution
def solution(input_data):
    # Your code here
    
    return result

# Test
input_data = ""  # Input will be provided
print(solution(input_data))
`,
      cpp: `#include <iostream>
#include <string>
using namespace std;

int main() {
    // Your code here
    string input;
    getline(cin, input);
    
    // Process and output
    cout << result << endl;
    
    return 0;
}
`,
      c: `#include <stdio.h>
#include <string.h>

int main() {
    // Your code here
    char input[1000];
    fgets(input, sizeof(input), stdin);
    
    // Process and output
    printf("%s\\n", result);
    
    return 0;
}
`,
      java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        
        // Your code here
        String input = scanner.nextLine();
        
        // Process and output
        System.out.println(result);
        
        scanner.close();
    }
}
`,
    };

    return templates[language] || templates['javascript'];
  }
}

export const localCodeExecutionService = new LocalCodeExecutionService();
