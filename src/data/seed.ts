import type { Task } from '../types';
import type { AppData } from '../services/storage';
import { subDays, format } from 'date-fns';

const today = new Date(2026, 5, 17); // 2026-06-17 (month is 0-indexed in JS Date)

const formatDateStr = (date: Date) => format(date, 'yyyy-MM-dd');

// Generate 30 days of heatmap history
const generateHeatmapHistory = () => {
  const history = [];
  const categories = ['Coding', 'Reading', 'Fitness', 'Learning', 'Personal', 'Work'] as const;
  
  // Create history for last 30 days, leaving a few days empty
  for (let i = 30; i >= 1; i--) {
    const date = subDays(today, i);
    // skip some days for realism
    if (i === 4 || i === 12 || i === 19 || i === 25) {
      continue;
    }
    
    // intensity level based on day
    const count = i % 5 === 0 ? 5 : i % 3 === 0 ? 3 : i % 2 === 0 ? 2 : 1;
    const dayCategories = [categories[i % categories.length]];
    if (count > 2) {
      dayCategories.push(categories[(i + 1) % categories.length]);
    }
    
    history.push({
      date: formatDateStr(date),
      count,
      categories: dayCategories,
      xpEarned: count * 10 + (i % 7 === 0 ? 20 : 0) // tasks XP + challenges XP
    });
  }
  return history;
};

const heatmapHistory = generateHeatmapHistory();

// Calculate total XP from history
const totalXp = heatmapHistory.reduce((sum, day) => sum + day.xpEarned, 0) + 120; // add baseline
// Level formula: Level * Level * 100
// Level 1: 0 XP
// Level 2: 400 XP
// Level 3: 900 XP
// Level 4: 1600 XP
// Total XP from history is around ~30 * 20 = ~600 XP + 120 = 720 XP (Level 2, near Level 3)
const level = 2;
const xpNeeded = level * level * 100; // 400 XP needed for lvl 3. Current XP is relative.

const generateTasks = (): Task[] => {
  const tasks: Task[] = [];
  
  // Pending tasks
  tasks.push({
    id: 'task-1',
    title: 'Complete Momentum store implementation',
    description: 'Implement the full Zustand store with streaks and gamification logic.',
    category: 'Coding',
    priority: 'High',
    dueDate: formatDateStr(today),
    completed: false,
    createdAt: formatDateStr(subDays(today, 1)),
    updatedAt: formatDateStr(today),
    recurring: 'None',
    estimatedMinutes: 60,
    subtasks: [
      { id: 'sub-1', title: 'Define interfaces', completed: true },
      { id: 'sub-2', title: 'Write local storage wrapper', completed: true },
      { id: 'sub-3', title: 'Write Zustand store code', completed: false },
      { id: 'sub-4', title: 'Test edge cases', completed: false }
    ]
  });

  tasks.push({
    id: 'task-2',
    title: 'Morning workout routine',
    description: '30 mins of yoga and stretching.',
    category: 'Fitness',
    priority: 'Medium',
    dueDate: formatDateStr(today),
    completed: false,
    createdAt: formatDateStr(today),
    updatedAt: formatDateStr(today),
    recurring: 'Daily',
    estimatedMinutes: 30,
    subtasks: []
  });

  tasks.push({
    id: 'task-3',
    title: 'Read Refactoring Chapter 3',
    description: 'Focus on code smells and design choices.',
    category: 'Reading',
    priority: 'Low',
    dueDate: formatDateStr(subDays(today, -1)), // Tomorrow
    completed: false,
    createdAt: formatDateStr(subDays(today, 2)),
    updatedAt: formatDateStr(subDays(today, 2)),
    recurring: 'Weekly',
    estimatedMinutes: 45,
    subtasks: [
      { id: 'sub-5', title: 'Read pages 75-100', completed: false },
      { id: 'sub-6', title: 'Take notes on design smells', completed: false }
    ]
  });

  // Recently completed tasks today for dashboard show
  tasks.push({
    id: 'task-completed-1',
    title: 'Clean workspace directory',
    description: 'Remove the temporary react project.',
    category: 'Work',
    priority: 'Medium',
    dueDate: formatDateStr(today),
    completed: true,
    createdAt: formatDateStr(today),
    updatedAt: formatDateStr(today),
    completionDate: formatDateStr(today),
    recurring: 'None',
    estimatedMinutes: 15,
    subtasks: []
  });

  tasks.push({
    id: 'task-completed-2',
    title: 'Review PR for dashboard metrics',
    description: 'Ensure correct charts data is being visualized.',
    category: 'Coding',
    priority: 'High',
    dueDate: formatDateStr(today),
    completed: true,
    createdAt: formatDateStr(today),
    updatedAt: formatDateStr(today),
    completionDate: formatDateStr(today),
    recurring: 'None',
    estimatedMinutes: 20,
    subtasks: []
  });

  return tasks;
};

export const seedData: AppData = {
  tasks: generateTasks(),
  xp: 750, // level 2, need 900 for level 3
  level: 2,
  currentStreak: 5,
  longestStreak: 12,
  productiveDays: 26,
  categoryStreaks: {
    Coding: 5,
    Reading: 2,
    Fitness: 3,
    Learning: 0,
    Personal: 1,
    Work: 4
  },
  freezeTokens: 1,
  freezeHistory: [
    { date: formatDateStr(subDays(today, 12)), reason: 'Automatic freeze applied due to no activity' }
  ],
  recoveryMode: false,
  recoveryTasksCompletedToday: 0,
  heatmapHistory,
  dailyChallenge: {
    id: 'challenge-today',
    title: 'Complete 3 tasks',
    type: 'complete_tasks',
    target: 3,
    progress: 2, // 2 completed tasks today
    completed: false,
    rewardXp: 20,
    date: formatDateStr(today)
  },
  achievements: [
    {
      id: 'first_task',
      title: 'First Step',
      description: 'Completed your first task!',
      unlocked: true,
      unlockedAt: formatDateStr(subDays(today, 28)),
      icon: 'CheckCircle2'
    },
    {
      id: 'first_subtask',
      title: 'Detail Oriented',
      description: 'Completed your first subtask!',
      unlocked: true,
      unlockedAt: formatDateStr(subDays(today, 25)),
      icon: 'ListTodo'
    },
    {
      id: 'streak_7',
      title: 'Weekly Wonder',
      description: 'Maintained a 7-day streak!',
      unlocked: true,
      unlockedAt: formatDateStr(subDays(today, 15)),
      icon: 'Flame'
    },
    {
      id: 'streak_30',
      title: 'Dedicated Habitist',
      description: 'Maintained a 30-day streak!',
      unlocked: false,
      icon: 'CalendarDays'
    },
    {
      id: 'tasks_100',
      title: 'Centurion',
      description: 'Completed 100 tasks in total!',
      unlocked: false,
      icon: 'Trophy'
    },
    {
      id: 'weekend_warrior',
      title: 'Weekend Warrior',
      description: 'Completed a task on both Saturday and Sunday in the same weekend.',
      unlocked: true,
      unlockedAt: formatDateStr(subDays(today, 9)),
      icon: 'Sword'
    },
    {
      id: 'early_bird',
      title: 'Early Bird',
      description: 'Completed a task before 7:00 AM.',
      unlocked: true,
      unlockedAt: formatDateStr(subDays(today, 20)),
      icon: 'Sunrise'
    },
    {
      id: 'night_owl',
      title: 'Night Owl',
      description: 'Completed a task after 10:00 PM.',
      unlocked: true,
      unlockedAt: formatDateStr(subDays(today, 14)),
      icon: 'Moon'
    },
    {
      id: 'recovery_master',
      title: 'Recovery Master',
      description: 'Successfully recovered a streak from Recovery Mode.',
      unlocked: false,
      icon: 'Sparkles'
    },
    {
      id: 'momentum_legend',
      title: 'Momentum Legend',
      description: 'Reached Level 10.',
      unlocked: false,
      icon: 'Crown'
    }
  ],
  settings: {
    theme: 'dark'
  },
  profile: {
    name: 'Alex Developer',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'
  }
};
