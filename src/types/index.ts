export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export type TaskCategory = 'Coding' | 'Reading' | 'Fitness' | 'Learning' | 'Personal' | 'Work';
export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskRecurring = 'None' | 'Daily' | 'Weekly' | 'Monthly';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string; // Date string format: YYYY-MM-DD
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  completionDate?: string;
  recurring: TaskRecurring;
  estimatedMinutes: number;
  subtasks: SubTask[];
}

export interface FreezeUsage {
  date: string; // YYYY-MM-DD
  reason: string;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  productiveDays: number;
  weeklyConsistency: number; // percentage (0-100)
  categoryStreaks: Record<TaskCategory, number>;
  freezeTokens: number;
  freezeHistory: FreezeUsage[];
  recoveryMode: boolean;
  recoveryTasksCompletedToday: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
  icon: string;
}

export interface GamificationState {
  level: number;
  xp: number;
  xpNeededForNextLevel: number;
  achievements: Achievement[];
}

export interface HeatmapDay {
  date: string; // YYYY-MM-DD
  count: number;
  categories: TaskCategory[];
  xpEarned: number;
}

export interface DailyChallenge {
  id: string;
  title: string;
  type: 'complete_tasks' | 'complete_oldest' | 'complete_subtasks' | 'complete_category' | 'maintain_streak';
  target: number;
  progress: number;
  completed: boolean;
  rewardXp: number;
  date: string; // YYYY-MM-DD
  targetCategory?: TaskCategory;
}

export interface UserSettings {
  theme: 'light' | 'dark';
}

export interface MomentumScoreData {
  score: number;
  trend: 'up' | 'down' | 'stable';
  suggestions: string[];
}
