import chalk from 'chalk';
import boxen from 'boxen';
import { Challenge, TOPICS, Difficulty } from './challenges';
import { UserProgress, getAccuracy, getTopicAccuracy } from './progress';

const MAX_WIDTH = 75;

/**
 * Wrap text to fit within a maximum width, preserving existing newlines.
 */
function wrapText(text: string, width: number): string {
  return text
    .split('\n')
    .map((line) => {
      if (line.length <= width) return line;
      const words = line.split(' ');
      const lines: string[] = [];
      let current = '';
      for (const word of words) {
        if (current.length + word.length + 1 > width && current.length > 0) {
          lines.push(current);
          current = word;
        } else {
          current = current ? current + ' ' + word : word;
        }
      }
      if (current) lines.push(current);
      return lines.join('\n');
    })
    .join('\n');
}

const ICONS = {
  correct: '\u2713',   // ✓
  wrong: '\u2717',     // ✗
  star: '\u2605',      // ★
  bullet: '\u25B8',    // ▸
  arrow: '\u25B6',     // ▶
  trophy: '\u265B',    // ♛
  fire: '\uD83D\uDD25', // 🔥
  book: '\u25A3',      // ▣
  target: '\u25CE',    // ◎
  lock: '\uD83D\uDD12', // 🔒
  brain: '\uD83E\uDDE0', // 🧠
  sparkle: '\u2728',     // ✨
  lightning: '\u26A1',   // ⚡
};

const DIFFICULTY_COLORS: Record<Difficulty, (s: string) => string> = {
  beginner: chalk.green,
  intermediate: chalk.yellow,
  advanced: chalk.red,
};

export function printBanner(): void {
  const banner = boxen(
    chalk.bold.green('shelltutor') +
      chalk.dim(' \u2014 Learn the terminal, one challenge at a time\n') +
      chalk.dim('Powered by GitHub Copilot CLI ') + chalk.dim(ICONS.brain),
    {
      padding: 1,
      margin: { top: 1, bottom: 1, left: 0, right: 0 },
      borderStyle: 'round',
      borderColor: 'green',
    }
  );
  console.log(banner);
}

export function printChallenge(challenge: Challenge, number?: number): void {
  const diffColor = DIFFICULTY_COLORS[challenge.difficulty];
  const topicLabel = TOPICS[challenge.topic];
  const label = number ? `Challenge #${number}` : challenge.title;

  const diffIcon = challenge.difficulty === 'beginner' ? ICONS.sparkle
    : challenge.difficulty === 'intermediate' ? ICONS.lightning
    : ICONS.lock;

  console.log();
  console.log(
    chalk.bold.white(`   ${ICONS.target} ${label}`)
  );
  console.log(
    chalk.dim('   ') +
      diffColor(`${diffIcon} [${challenge.difficulty}]`) +
      chalk.dim(` \u2022 ${topicLabel}`)
  );
  console.log();

  const box = boxen(chalk.white(wrapText(challenge.description, MAX_WIDTH - 10)), {
    padding: { top: 0, bottom: 0, left: 1, right: 1 },
    margin: { top: 0, bottom: 0, left: 3, right: 0 },
    borderStyle: 'single',
    borderColor: 'cyan',
  });
  console.log(box);
  console.log();
}

export function printCorrect(message?: string): void {
  console.log(
    chalk.green.bold(`   ${ICONS.correct} Correct! `) +
      chalk.green(ICONS.sparkle) +
      (message ? chalk.dim(` ${message}`) : '')
  );
}

export function printIncorrect(feedback?: string): void {
  console.log(chalk.red.bold(`   ${ICONS.wrong} Not quite.`));
  if (feedback) {
    console.log();
    console.log(chalk.dim(`   ${feedback}`));
  }
}

export function printHint(hint: string): void {
  const box = boxen(chalk.yellow(wrapText(hint, MAX_WIDTH - 6)), {
    title: chalk.yellow.bold('Hint'),
    titleAlignment: 'left',
    padding: { top: 0, bottom: 0, left: 1, right: 1 },
    margin: { top: 0, bottom: 0, left: 3, right: 0 },
    borderStyle: 'round',
    borderColor: 'yellow',
  });
  console.log(box);
}

export function printExplanation(explanation: string): void {
  const box = boxen(chalk.white(wrapText(explanation, MAX_WIDTH - 6)), {
    title: chalk.cyan.bold('Explanation'),
    titleAlignment: 'left',
    padding: { top: 0, bottom: 0, left: 1, right: 1 },
    margin: { top: 0, bottom: 1, left: 3, right: 0 },
    borderStyle: 'round',
    borderColor: 'cyan',
  });
  console.log(box);
}

export function printSolution(answers: string[]): void {
  console.log(chalk.dim('   Expected solution(s):'));
  for (const answer of answers.slice(0, 3)) {
    console.log(chalk.cyan(`     $ ${answer}`));
  }
  console.log();
}

export function printScore(correct: number, total: number, streak: number): void {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const streakText = streak > 1 ? chalk.yellow(` ${ICONS.fire} ${streak} streak!`) : '';

  console.log(
    chalk.dim('   Score: ') +
      chalk.bold.white(`${correct}/${total}`) +
      chalk.dim(` (${pct}%)`) +
      streakText
  );
  console.log();
}
export function printStats(progress: UserProgress): void {
  console.log();
  console.log(chalk.bold.white(`   ${ICONS.trophy} Your Progress`));
  console.log();

  const accuracy = getAccuracy(progress);
  const bar = renderBar(accuracy, 30);

  console.log(
    chalk.dim('   Total attempted: ') +
      chalk.bold.white(String(progress.totalAttempted))
  );
  console.log(
    chalk.dim('   Total correct:   ') +
      chalk.bold.green(String(progress.totalCorrect))
  );
  console.log(
    chalk.dim('   Accuracy:        ') + bar + chalk.dim(` ${accuracy}%`)
  );
  console.log(
    chalk.dim('   Best streak:     ') +
      chalk.bold.yellow(String(progress.bestStreak))
  );
  console.log(
    chalk.dim('   Challenges done: ') +
      chalk.bold.cyan(String(progress.completedChallenges.length))
  );
  console.log();

  // Topic breakdown
  console.log(chalk.bold.white('   Topic Breakdown:'));
  console.log();

  for (const [topic, label] of Object.entries(TOPICS)) {
    const topicAcc = getTopicAccuracy(progress, topic);
    const score = progress.topicScores[topic];
    if (score && score.attempted > 0) {
      const topicBar = renderBar(topicAcc, 20);
      console.log(
        chalk.dim('   ') +
          chalk.white(label.padEnd(24)) +
          topicBar +
          chalk.dim(` ${score.correct}/${score.attempted} (${topicAcc}%)`)
      );
    } else {
      console.log(
        chalk.dim('   ') +
          chalk.dim(label.padEnd(24)) +
          chalk.dim('not started')
      );
    }
  }
  console.log();
}

export function printTopicList(): void {
  console.log();
  console.log(chalk.bold.white(`   ${ICONS.book} Available Topics`));
  console.log();

  for (const [key, label] of Object.entries(TOPICS)) {
    console.log(
      chalk.dim('   ') +
        chalk.cyan(ICONS.bullet) +
        chalk.white(` ${label}`) +
        chalk.dim(` (${key})`)
    );
  }
  console.log();
}

export function printCopilotStatus(available: boolean): void {
  if (available) {
    console.log(
      chalk.dim('   ') +
        chalk.green(`${ICONS.correct} GitHub Copilot CLI detected`) +
        chalk.dim(' \u2014 AI-powered evaluation enabled ') +
        chalk.green(ICONS.brain)
    );
  } else {
    console.log(
      chalk.dim('   ') +
        chalk.yellow('! GitHub Copilot CLI not found') +
        chalk.dim(' — using local answer checking')
    );
    console.log(
      chalk.dim('     Install: ') +
        chalk.cyan('gh extension install github/gh-copilot')
    );
  }
  console.log();
}

export function printSessionSummary(
  correct: number,
  total: number,
  streak: number
): void {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  let grade = '';
  let gradeIcon = '';
  if (pct === 100) { grade = 'Perfect!'; gradeIcon = ICONS.trophy; }
  else if (pct >= 80) { grade = 'Excellent!'; gradeIcon = ICONS.star; }
  else if (pct >= 60) { grade = 'Good work!'; gradeIcon = ICONS.sparkle; }
  else if (pct >= 40) { grade = 'Keep practicing!'; gradeIcon = ICONS.lightning; }
  else { grade = 'Don\'t give up!'; gradeIcon = ICONS.brain; }

  const bar = renderBar(pct, 20);

  const box = boxen(
    chalk.bold.white(`Session Complete\n\n`) +
      `Score: ${chalk.bold(String(correct))}/${total}  ${bar} ${pct}%\n` +
      (streak > 0 ? `Best streak: ${chalk.yellow(String(streak))} ${ICONS.fire}\n` : '') +
      `\n${gradeIcon} ${chalk.bold(grade)}`,
    {
      padding: 1,
      margin: { top: 1, bottom: 1, left: 3, right: 0 },
      borderStyle: 'round',
      borderColor: pct >= 60 ? 'green' : 'yellow',
    }
  );
  console.log(box);
}

export function printFollowUp(suggestion: string): void {
  if (!suggestion) return;
  const box = boxen(chalk.white(wrapText(suggestion, MAX_WIDTH - 6)), {
    title: chalk.magenta.bold('What to Practice Next'),
    titleAlignment: 'left',
    padding: { top: 0, bottom: 0, left: 1, right: 1 },
    margin: { top: 0, bottom: 1, left: 3, right: 0 },
    borderStyle: 'round',
    borderColor: 'magenta',
  });
  console.log(box);
}

export function printInfo(message: string): void {
  console.log(chalk.dim(`   ${ICONS.correct} ${message}`));
}

export function printError(message: string): void {
  console.log(chalk.red(`   ${ICONS.wrong} ${message}`));
}

export function printFooter(): void {
  console.log(
    chalk.dim('   Powered by shelltutor + GitHub Copilot CLI')
  );
  console.log();
}

function renderBar(pct: number, width: number): string {
  const filled = Math.round((pct / 100) * width);
  const empty = width - filled;
  const color = pct >= 70 ? chalk.green : pct >= 40 ? chalk.yellow : chalk.red;
  return color('\u2588'.repeat(filled)) + chalk.dim('\u2591'.repeat(empty));
}
