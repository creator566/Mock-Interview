import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

const execAsync = promisify(exec);

export interface ExecutionResult {
  success: boolean;
  output: string;
  error?: string;
  executionTime: number;
  memoryUsed?: number;
}

export interface TestCase {
  input: string;
  expectedOutput: string;
}

export interface CodeExecutionRequest {
  code: string;
  language: 'javascript' | 'python' | 'java' | 'cpp' | 'c';
  testCases: TestCase[];
  timeLimit?: number; // in milliseconds
}

export class LocalCodeExecutor {
  private tempDir: string;

  constructor() {
    this.tempDir = path.join(os.tmpdir(), 'placement-tracker-code');
    this.ensureTempDir();
  }

  private ensureTempDir(): void {
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  /**
   * Execute code and run all test cases
   */
  async executeCode(request: CodeExecutionRequest): Promise<{
    results: ExecutionResult[];
    passed: number;
    failed: number;
    totalTime: number;
  }> {
    const startTime = Date.now();
    const results: ExecutionResult[] = [];
    let passed = 0;
    let failed = 0;

    for (const testCase of request.testCases) {
      const result = await this.runSingleTestCase(
        request.code,
        request.language,
        testCase,
        request.timeLimit || 5000
      );

      results.push(result);
      if (result.success) {
        passed++;
      } else {
        failed++;
      }
    }

    const totalTime = Date.now() - startTime;

    return {
      results,
      passed,
      failed,
      totalTime,
    };
  }

  /**
   * Run a single test case
   */
  private async runSingleTestCase(
    code: string,
    language: string,
    testCase: TestCase,
    timeLimit: number
  ): Promise<ExecutionResult> {
    const startTime = Date.now();

    try {
      const { filePath, compiledPath } = await this.prepareCodeFile(code, language);
      
      // Compile if necessary
      if (language === 'cpp' || language === 'c' || language === 'java') {
        await this.compileCode(filePath, compiledPath, language);
      }

      // Execute with input
      const output = await this.runCode(
        language === 'cpp' || language === 'c' || language === 'java' ? compiledPath : filePath,
        language,
        testCase.input,
        timeLimit
      );

      const executionTime = Date.now() - startTime;

      // Compare output
      const normalizedOutput = this.normalizeOutput(output);
      const normalizedExpected = this.normalizeOutput(testCase.expectedOutput);
      const success = normalizedOutput === normalizedExpected;

      // Cleanup
      this.cleanup(filePath, compiledPath);

      return {
        success,
        output: output.trim(),
        executionTime,
        error: success ? undefined : `Expected: ${testCase.expectedOutput}\nGot: ${output}`,
      };
    } catch (error: any) {
      const executionTime = Date.now() - startTime;
      return {
        success: false,
        output: '',
        error: error.message || 'Execution failed',
        executionTime,
      };
    }
  }

  /**
   * Prepare code file for execution
   */
  private async prepareCodeFile(
    code: string,
    language: string
  ): Promise<{ filePath: string; compiledPath: string }> {
    const timestamp = Date.now();
    const extensions: Record<string, string> = {
      javascript: 'js',
      python: 'py',
      java: 'java',
      cpp: 'cpp',
      c: 'c',
    };

    const ext = extensions[language];
    const fileName = `code_${timestamp}.${ext}`;
    const filePath = path.join(this.tempDir, fileName);

    // For Java, extract class name from code
    let finalCode = code;
    if (language === 'java') {
      const className = this.extractJavaClassName(code) || 'Solution';
      finalCode = code.replace(/class\s+\w+/, `class ${className}`);
      const javaFileName = `${className}.java`;
      const javaFilePath = path.join(this.tempDir, javaFileName);
      fs.writeFileSync(javaFilePath, finalCode);
      return {
        filePath: javaFilePath,
        compiledPath: path.join(this.tempDir, className),
      };
    }

    fs.writeFileSync(filePath, finalCode);

    const compiledPath = language === 'cpp' || language === 'c'
      ? path.join(this.tempDir, `executable_${timestamp}`)
      : filePath;

    return { filePath, compiledPath };
  }

  /**
   * Extract Java class name from code
   */
  private extractJavaClassName(code: string): string | null {
    const match = code.match(/public\s+class\s+(\w+)/);
    return match ? match[1] : null;
  }

  /**
   * Compile code (for C, C++, Java)
   */
  private async compileCode(
    filePath: string,
    outputPath: string,
    language: string
  ): Promise<void> {
    let compileCommand: string;

    switch (language) {
      case 'cpp':
        compileCommand = `g++ "${filePath}" -o "${outputPath}" -std=c++17`;
        break;
      case 'c':
        compileCommand = `gcc "${filePath}" -o "${outputPath}"`;
        break;
      case 'java':
        const dir = path.dirname(filePath);
        compileCommand = `javac "${filePath}" -d "${dir}"`;
        break;
      default:
        throw new Error(`Compilation not supported for ${language}`);
    }

    try {
      await execAsync(compileCommand, { timeout: 10000 });
    } catch (error: any) {
      throw new Error(`Compilation Error: ${error.stderr || error.message}`);
    }
  }

  /**
   * Run compiled/interpreted code with input
   */
  private async runCode(
    filePath: string,
    language: string,
    input: string,
    timeLimit: number
  ): Promise<string> {
    let runCommand: string;

    switch (language) {
      case 'javascript':
        runCommand = `node "${filePath}"`;
        break;
      case 'python':
        runCommand = `python3 "${filePath}"`;
        break;
      case 'java':
        const className = path.basename(filePath);
        const dir = path.dirname(filePath);
        runCommand = `cd "${dir}" && java ${className}`;
        break;
      case 'cpp':
      case 'c':
        runCommand = `"${filePath}"`;
        break;
      default:
        throw new Error(`Execution not supported for ${language}`);
    }

    try {
      const { stdout, stderr } = await execAsync(runCommand, {
        timeout: timeLimit,
        input: input,
        maxBuffer: 1024 * 1024 * 10, // 10MB buffer
      });

      if (stderr && !stdout) {
        throw new Error(stderr);
      }

      return stdout;
    } catch (error: any) {
      if (error.killed) {
        throw new Error('Time Limit Exceeded');
      }
      throw new Error(`Runtime Error: ${error.stderr || error.message}`);
    }
  }

  /**
   * Normalize output for comparison
   */
  private normalizeOutput(output: string): string {
    return output
      .trim()
      .replace(/\r\n/g, '\n')
      .replace(/\s+$/gm, '') // Remove trailing whitespace from each line
      .replace(/\n+$/, ''); // Remove trailing newlines
  }

  /**
   * Cleanup temporary files
   */
  private cleanup(filePath: string, compiledPath?: string): void {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      if (compiledPath && compiledPath !== filePath && fs.existsSync(compiledPath)) {
        fs.unlinkSync(compiledPath);
      }
      // Clean Java class files
      if (filePath.endsWith('.java')) {
        const classFile = filePath.replace('.java', '.class');
        if (fs.existsSync(classFile)) {
          fs.unlinkSync(classFile);
        }
      }
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  }

  /**
   * Validate code syntax without execution
   */
  async validateSyntax(code: string, language: string): Promise<{
    valid: boolean;
    error?: string;
  }> {
    try {
      const { filePath, compiledPath } = await this.prepareCodeFile(code, language);
      
      if (language === 'cpp' || language === 'c' || language === 'java') {
        await this.compileCode(filePath, compiledPath, language);
      }

      this.cleanup(filePath, compiledPath);
      return { valid: true };
    } catch (error: any) {
      return {
        valid: false,
        error: error.message,
      };
    }
  }
}

// Singleton instance
export const codeExecutor = new LocalCodeExecutor();
