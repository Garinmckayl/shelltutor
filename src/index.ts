#!/usr/bin/env node

import { Command } from 'commander';
import inquirer from 'inquirer';
import ora from 'ora';
import chalk from 'chalk';

import {
  Challenge,
  CHALLENGES,
  TOPICS,
  Topic,
  Difficulty,
  getChallengesByTopic,
  getRandomChallenge,
} from './challenges';

import {
  isCopilotAvailable,
  evaluateAnswer,
  generateHint,
  explainCommand,
  explainSolution,
  suggestFollowUp,
} from './copilot';

import {
  loadProgress,
  recordAttempt,
  resetProgress,
  UserProgress,
} from './progress';

import {
  printBanner,
  printChallenge,
  printCorrect,
  printIncorrect,
  printHint,
  printExplanation,
  printSolution,
  printScore,
  printStats,
  printTopicList,
  printCopilotStatus,
  printSessionSummary,
  printFollowUp,
  printInfo,
  printError,
  printFooter,
} from './ui';

const program = new Command();

program
  .name('shelltutor')
  .description(
    'Interactive shell command tutor powered by GitHub Copilot CLI — learn the terminal through hands-on challenges'
  )
  .version('1.0.0');

// ─── PRACTICE ─────────────────────────────────────────────────────────────────

program
  .command('practice')
  .description('Practice shell challenges interactively')
  .option('-t, --topic <topic>', 'Filter by topic (files, text, permissions, processes, networking, git, pipes, search)')
  .option('-d, --difficulty <level>', 'Filter by difficulty (beginner, intermediate, advanced)')
  .option('-n, --count <number>', 'Number of challenges (default: 5)', '5')
  .action(async (options) => {
    printBanner();

    const copilotAvailable = await isCopilotAvailable();
    printCopilotStatus(copilotAvailable);

    const count = parseInt(options.count, 10) || 5;
    const topic = options.topic as Topic | undefined;
    const difficulty = options.difficulty as Difficulty | undefined;

    if (topic && !TOPICS[topic]) {
      printError(`Unknown topic "${topic}". Use "shelltutor topics" to see available topics.`);
      process.exit(1);
    }

    let progress = loadProgress();
    let sessionCorrect = 0;
    let sessionTotal = 0;
    let sessionStreak = 0;
    let bestSessionStreak = 0;
    const usedIds: string[] = [];
    const incorrectChallenges: Challenge[] = [];

    for (let i = 0; i < count; i++) {
      const challenge = getRandomChallenge(topic, difficulty, usedIds);
      if (!challenge) {
        printInfo('No more challenges available with these filters!');
        break;
      }
      usedIds.push(challenge.id);

      printChallenge(challenge, i + 1);

      let solved = false;
      let attempts = 0;
      const maxAttempts = 3;

      while (!solved && attempts < maxAttempts) {
        const { answer } = await inquirer.prompt([
          {
            type: 'input',
            name: 'answer',
            message: chalk.cyan('   Your command:'),
            prefix: '',
          },
        ]);

        const trimmed = answer.trim().toLowerCase();

        // Special commands
        if (trimmed === 'hint' || trimmed === 'h') {
          if (copilotAvailable) {
            const spinner = ora({ text: 'Asking Copilot for a hint...', indent: 3 }).start();
            const hint = await generateHint(challenge);
            spinner.stop();
            printHint(hint);
          } else {
            printHint(challenge.hint);
          }
          continue; // Don't count as attempt
        }

        if (trimmed === 'skip' || trimmed === 's') {
          printInfo('Skipped.');
          printSolution(challenge.expectedAnswers);
          break;
        }

        if (trimmed === 'quit' || trimmed === 'q') {
          printSessionSummary(sessionCorrect, sessionTotal, bestSessionStreak);
          printFooter();
          return;
        }

        attempts++;
        sessionTotal++;

        // Evaluate answer
        let result: { correct: boolean; feedback: string };

        if (copilotAvailable) {
          const spinner = ora({ text: 'Copilot is evaluating...', indent: 3 }).start();
          result = await evaluateAnswer(challenge, answer.trim());
          spinner.stop();
        } else {
          // Local-only evaluation
          const normalized = answer.trim().replace(/\s+/g, ' ');
          const isCorrect = challenge.expectedAnswers.some(
            (exp) => normalized === exp.trim().replace(/\s+/g, ' ')
          );
          result = {
            correct: isCorrect,
            feedback: isCorrect ? '' : `Expected one of: ${challenge.expectedAnswers[0]}`,
          };
        }

        if (result.correct) {
          solved = true;
          sessionCorrect++;
          sessionStreak++;
          if (sessionStreak > bestSessionStreak) bestSessionStreak = sessionStreak;

          printCorrect();

          if (result.feedback) {
            console.log(chalk.dim(`   ${result.feedback}`));
          }

          progress = recordAttempt(progress, challenge.id, challenge.topic, true);
        } else {
          sessionStreak = 0;
          printIncorrect();

          if (result.feedback) {
            console.log(chalk.dim(`   ${result.feedback}`));
          }

          if (attempts < maxAttempts) {
            console.log(
              chalk.dim(`   ${maxAttempts - attempts} attempt(s) remaining. Type "hint" for help or "skip" to move on.`)
            );
          } else {
            console.log(chalk.dim('   Out of attempts.'));
            printSolution(challenge.expectedAnswers);
            incorrectChallenges.push(challenge);
            progress = recordAttempt(progress, challenge.id, challenge.topic, false);
          }
        }
      }

      // Show explanation after each challenge
      if (copilotAvailable) {
        const spinner = ora({ text: 'Copilot is explaining...', indent: 3 }).start();
        const explanation = await explainSolution(challenge);
        spinner.stop();
        printExplanation(explanation);
      } else {
        printExplanation(challenge.explanation);
      }

      printScore(sessionCorrect, sessionTotal, sessionStreak);
    }

    // Session summary
    printSessionSummary(sessionCorrect, sessionTotal, bestSessionStreak);

    // Follow-up suggestions
    if (incorrectChallenges.length > 0 && copilotAvailable) {
      const spinner = ora({ text: 'Getting personalized recommendations...', indent: 3 }).start();
      const followUp = await suggestFollowUp(incorrectChallenges);
      spinner.stop();
      printFollowUp(followUp);
    }

    printFooter();
  });

// ─── CHALLENGE (timed quiz) ──────────────────────────────────────────────────

program
  .command('quiz')
  .description('Timed quiz mode — test your skills under pressure')
  .option('-d, --difficulty <level>', 'Difficulty (beginner, intermediate, advanced)', 'beginner')
  .option('-n, --count <number>', 'Number of questions (default: 10)', '10')
  .action(async (options) => {
    printBanner();

    const copilotAvailable = await isCopilotAvailable();
    printCopilotStatus(copilotAvailable);

    const count = parseInt(options.count, 10) || 10;
    const difficulty = options.difficulty as Difficulty;

    const validDifficulties: Difficulty[] = ['beginner', 'intermediate', 'advanced'];
    if (!validDifficulties.includes(difficulty)) {
      printError(`Unknown difficulty "${options.difficulty}". Use: beginner, intermediate, or advanced.`);
      process.exit(1);
    }

    console.log(chalk.bold.yellow('   QUIZ MODE'));
    console.log(chalk.dim('   One attempt per question. No hints. Let\'s go!\n'));

    let progress = loadProgress();
    let correct = 0;
    let total = 0;
    const usedIds: string[] = [];
    const startTime = Date.now();

    for (let i = 0; i < count; i++) {
      const challenge = getRandomChallenge(undefined, difficulty, usedIds);
      if (!challenge) {
        printInfo('No more challenges available!');
        break;
      }
      usedIds.push(challenge.id);

      printChallenge(challenge, i + 1);

      const { answer } = await inquirer.prompt([
        {
          type: 'input',
          name: 'answer',
          message: chalk.cyan('   Your command:'),
          prefix: '',
        },
      ]);

      if (answer.trim().toLowerCase() === 'quit' || answer.trim().toLowerCase() === 'q') {
        break;
      }

      total++;

      let isCorrect = false;

      if (copilotAvailable) {
        const spinner = ora({ text: 'Evaluating...', indent: 3 }).start();
        const result = await evaluateAnswer(challenge, answer.trim());
        spinner.stop();
        isCorrect = result.correct;
      } else {
        const normalized = answer.trim().replace(/\s+/g, ' ');
        isCorrect = challenge.expectedAnswers.some(
          (exp) => normalized === exp.trim().replace(/\s+/g, ' ')
        );
      }

      if (isCorrect) {
        correct++;
        printCorrect();
      } else {
        printIncorrect();
        printSolution(challenge.expectedAnswers);
      }

      progress = recordAttempt(progress, challenge.id, challenge.topic, isCorrect);
      printScore(correct, total, 0);
    }

    const elapsed = Math.round((Date.now() - startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;

    console.log(chalk.dim(`   Time: ${minutes}m ${seconds}s`));
    printSessionSummary(correct, total, 0);
    printFooter();
  });

// ─── EXPLAIN ──────────────────────────────────────────────────────────────────

program
  .command('explain <command...>')
  .description('Ask Copilot CLI to explain any shell command')
  .action(async (commandParts: string[]) => {
    printBanner();

    const command = commandParts.join(' ');
    console.log(chalk.dim('   Command: ') + chalk.cyan(`$ ${command}`));
    console.log();

    const copilotAvailable = await isCopilotAvailable();

    if (!copilotAvailable) {
      printError(
        'GitHub Copilot CLI is required for the explain command.'
      );
      console.log(
        chalk.dim('   Install: ') +
          chalk.cyan('gh extension install github/gh-copilot')
      );
      process.exit(1);
    }

    const spinner = ora({ text: 'Asking Copilot CLI to explain...', indent: 3 }).start();
    const explanation = await explainCommand(command);
    spinner.stop();

    printExplanation(explanation);
    printFooter();
  });

// ─── TOPICS ───────────────────────────────────────────────────────────────────

program
  .command('topics')
  .description('List all available challenge topics')
  .action(() => {
    printBanner();
    printTopicList();

    // Show challenge counts per topic
    console.log(chalk.bold.white('   Challenge Counts:'));
    console.log();
    for (const [key, label] of Object.entries(TOPICS)) {
      const challenges = getChallengesByTopic(key as Topic);
      const beginner = challenges.filter((c) => c.difficulty === 'beginner').length;
      const intermediate = challenges.filter((c) => c.difficulty === 'intermediate').length;
      const advanced = challenges.filter((c) => c.difficulty === 'advanced').length;

      console.log(
        chalk.dim('   ') +
          chalk.white(label.padEnd(24)) +
          chalk.green(`${beginner}B `) +
          chalk.yellow(`${intermediate}I `) +
          chalk.red(`${advanced}A`)
      );
    }
    console.log();
    printFooter();
  });

// ─── STATS ────────────────────────────────────────────────────────────────────

program
  .command('stats')
  .description('View your progress and scores')
  .action(() => {
    printBanner();
    const progress = loadProgress();

    if (progress.totalAttempted === 0) {
      printInfo('No progress yet! Run "shelltutor practice" to get started.');
    } else {
      printStats(progress);
    }

    printFooter();
  });

// ─── RESET ────────────────────────────────────────────────────────────────────

program
  .command('reset')
  .description('Reset your progress')
  .action(async () => {
    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: 'Are you sure you want to reset all progress?',
        default: false,
      },
    ]);

    if (confirm) {
      if (resetProgress()) {
        printInfo('Progress reset successfully.');
      } else {
        printInfo('No progress file found.');
      }
    }
  });

// Parse and execute
program.parse();

// Handle unhandled promise rejections
process.on('unhandledRejection', (error) => {
  printError(`Unexpected error: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});

// Show help if no command
if (!process.argv.slice(2).length) {
  printBanner();
  program.outputHelp();
  console.log();
  console.log(chalk.dim('   Quick start: shelltutor practice'));
  console.log(chalk.dim('   Learn a command: shelltutor explain "find . -name *.js"'));
  console.log();
}
