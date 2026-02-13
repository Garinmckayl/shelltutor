import { execFile } from 'child_process';
import { promisify } from 'util';
import chalk from 'chalk';
import { Challenge } from './challenges';

const execFileAsync = promisify(execFile);

/**
 * Check if GitHub Copilot CLI is available.
 */
export async function isCopilotAvailable(): Promise<boolean> {
  try {
    const { stdout } = await execFileAsync('gh', ['copilot', '--', '--version'], {
      timeout: 15000,
    });
    return stdout.includes('Copilot CLI');
  } catch {
    return false;
  }
}

/**
 * Ask Copilot CLI to process a prompt.
 * Uses `gh copilot -- -p "prompt"` which is the current Copilot CLI interface.
 */
async function askCopilot(prompt: string): Promise<string> {
  try {
    const { stdout } = await execFileAsync(
      'gh',
      ['copilot', '--', '-p', prompt],
      {
        timeout: 60000,
        maxBuffer: 1024 * 1024,
      }
    );
    return cleanOutput(stdout);
  } catch {
    return '';
  }
}

/**
 * Clean ANSI escape codes and usage stats from output.
 */
function cleanOutput(output: string): string {
  let cleaned = output
    .replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '')
    .replace(/\r/g, '');

  // Remove trailing usage statistics — find the earliest marker
  const markers = ['\nTotal usage est:', '\nAPI time spent:'];
  let earliest = cleaned.length;
  for (const marker of markers) {
    const idx = cleaned.indexOf(marker);
    if (idx !== -1 && idx < earliest) {
      earliest = idx;
    }
  }
  if (earliest < cleaned.length) {
    cleaned = cleaned.substring(0, earliest);
  }

  return cleaned.trim();
}

/**
 * Convert markdown formatting to terminal-friendly text with chalk colors.
 */
function renderMarkdown(text: string): string {
  return text
    .split('\n')
    .map((line) => {
      // Headers: ## Title -> bold white
      if (/^#{1,3}\s/.test(line)) {
        return chalk.bold.white(line.replace(/^#{1,3}\s+/, ''));
      }
      // Bold: **text** -> chalk bold
      line = line.replace(/\*\*([^*]+)\*\*/g, (_, content) => chalk.bold(content));
      // Inline code: `text` -> chalk cyan
      line = line.replace(/`([^`]+)`/g, (_, content) => chalk.cyan(content));
      return line;
    })
    .join('\n');
}

/**
 * Use Copilot CLI to evaluate if a user's answer is correct or equivalent
 * to the expected answer for a challenge.
 */
export async function evaluateAnswer(
  challenge: Challenge,
  userAnswer: string
): Promise<{
  correct: boolean;
  feedback: string;
}> {
  // First do a local check
  const localCorrect = localCheck(challenge, userAnswer);
  if (localCorrect) {
    return { correct: true, feedback: '' };
  }

  // Ask Copilot CLI to evaluate
  const prompt = `I'm a shell tutor. A student was asked: "${challenge.description}". They answered: "${userAnswer}". The expected correct answers include: ${challenge.expectedAnswers.join(', ')}. Is the student's answer functionally correct or equivalent? Reply with CORRECT or INCORRECT, then a brief explanation of why.`;

  const response = await askCopilot(prompt);

  if (response) {
    // Check the first line only for CORRECT/INCORRECT verdict.
    // We check for INCORRECT first since "INCORRECT" contains "CORRECT".
    const firstLine = response.split('\n')[0].toUpperCase();
    const isIncorrect = /\bINCORRECT\b/.test(firstLine);
    const isCorrect = !isIncorrect && /\bCORRECT\b/.test(firstLine);
    return {
      correct: isCorrect,
      feedback: renderMarkdown(response),
    };
  }

  // Fallback if Copilot is unavailable
  return {
    correct: false,
    feedback: `Your answer "${userAnswer}" doesn't match the expected solutions. Try again or type "hint" for help.`,
  };
}

/**
 * Local answer checking — matches exact answers or common variations.
 */
function localCheck(challenge: Challenge, userAnswer: string): boolean {
  const normalized = userAnswer.trim().replace(/\s+/g, ' ');
  return challenge.expectedAnswers.some((expected) => {
    const normalizedExpected = expected.trim().replace(/\s+/g, ' ');
    return normalized === normalizedExpected;
  });
}

/**
 * Use Copilot CLI to generate a hint for a challenge.
 */
export async function generateHint(challenge: Challenge): Promise<string> {
  const prompt = `Give a helpful hint (without revealing the full answer) for this shell challenge: "${challenge.description}". The solution involves: ${challenge.expectedAnswers[0].split(' ')[0]}. Be concise — 1-2 sentences max.`;

  const response = await askCopilot(prompt);
  return response ? renderMarkdown(response) : challenge.hint;
}

/**
 * Use Copilot CLI to explain a shell command.
 */
export async function explainCommand(command: string): Promise<string> {
  const prompt = `Explain this shell command in plain English, breaking down each part: ${command}`;
  const response = await askCopilot(prompt);
  return response ? renderMarkdown(response) : `No explanation available. Make sure GitHub Copilot CLI is installed.`;
}

/**
 * Use Copilot CLI to explain the solution after a challenge.
 */
export async function explainSolution(challenge: Challenge): Promise<string> {
  const prompt = `Explain this shell command and why it's the solution to "${challenge.description}": ${challenge.expectedAnswers[0]}. Be educational and concise.`;

  const response = await askCopilot(prompt);
  return response ? renderMarkdown(response) : challenge.explanation;
}

/**
 * Use Copilot CLI to suggest a follow-up learning topic based on mistakes.
 */
export async function suggestFollowUp(
  incorrectChallenges: Challenge[]
): Promise<string> {
  if (incorrectChallenges.length === 0) return 'Great job! You got everything right.';

  const topics = incorrectChallenges.map((c) => c.topic).join(', ');
  const prompt = `A student struggled with these shell topics: ${topics}. Suggest 2-3 specific things they should practice next and why. Be encouraging and concise.`;

  const response = await askCopilot(prompt);
  return response ? renderMarkdown(response) : `Consider reviewing: ${[...new Set(incorrectChallenges.map((c) => c.topic))].join(', ')}`;
}
