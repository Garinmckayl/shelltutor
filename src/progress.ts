import fs from 'fs';
import path from 'path';
import os from 'os';

export interface UserProgress {
  totalAttempted: number;
  totalCorrect: number;
  streak: number;
  bestStreak: number;
  completedChallenges: string[];
  incorrectChallenges: string[];
  topicScores: Record<string, { attempted: number; correct: number }>;
  lastSessionDate: string;
}

const DEFAULT_PROGRESS: UserProgress = {
  totalAttempted: 0,
  totalCorrect: 0,
  streak: 0,
  bestStreak: 0,
  completedChallenges: [],
  incorrectChallenges: [],
  topicScores: {},
  lastSessionDate: '',
};

function getProgressPath(): string {
  return path.join(os.homedir(), '.shelltutor-progress.json');
}

export function loadProgress(): UserProgress {
  try {
    const data = fs.readFileSync(getProgressPath(), 'utf-8');
    return { ...DEFAULT_PROGRESS, ...JSON.parse(data) };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: UserProgress): void {
  progress.lastSessionDate = new Date().toISOString();
  fs.writeFileSync(getProgressPath(), JSON.stringify(progress, null, 2));
}

export function recordAttempt(
  progress: UserProgress,
  challengeId: string,
  topic: string,
  correct: boolean
): UserProgress {
  progress.totalAttempted++;

  if (!progress.topicScores[topic]) {
    progress.topicScores[topic] = { attempted: 0, correct: 0 };
  }
  progress.topicScores[topic].attempted++;

  if (correct) {
    progress.totalCorrect++;
    progress.streak++;
    progress.topicScores[topic].correct++;
    if (progress.streak > progress.bestStreak) {
      progress.bestStreak = progress.streak;
    }
    if (!progress.completedChallenges.includes(challengeId)) {
      progress.completedChallenges.push(challengeId);
    }
    // Remove from incorrect if previously wrong
    progress.incorrectChallenges = progress.incorrectChallenges.filter(
      (id) => id !== challengeId
    );
  } else {
    progress.streak = 0;
    if (!progress.incorrectChallenges.includes(challengeId)) {
      progress.incorrectChallenges.push(challengeId);
    }
  }

  saveProgress(progress);
  return progress;
}

export function getAccuracy(progress: UserProgress): number {
  if (progress.totalAttempted === 0) return 0;
  return Math.round((progress.totalCorrect / progress.totalAttempted) * 100);
}

export function getTopicAccuracy(
  progress: UserProgress,
  topic: string
): number {
  const score = progress.topicScores[topic];
  if (!score || score.attempted === 0) return 0;
  return Math.round((score.correct / score.attempted) * 100);
}

export function resetProgress(): boolean {
  try {
    fs.unlinkSync(getProgressPath());
    return true;
  } catch {
    return false;
  }
}
