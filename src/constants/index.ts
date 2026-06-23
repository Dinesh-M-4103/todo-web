import type { TaskCategory, TaskPriority, TaskRecurring, Achievement } from '../types';

export const CATEGORIES: TaskCategory[] = [
  'Coding',
  'Reading',
  'Fitness',
  'Learning',
  'Personal',
  'Work'
];

export const PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High'];

export const RECURRING_OPTIONS: TaskRecurring[] = ['None', 'Daily', 'Weekly', 'Monthly'];

export const XP_VALUES = {
  TASK_COMPLETE: 10,
  SUBTASK_COMPLETE: 3,
  DAILY_CHALLENGE: 20,
  STREAK_7_DAY: 50,
  STREAK_30_DAY: 200,
  MOMENTUM_RECOVERY: 25,
};

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_task',
    title: 'First Step',
    description: 'Completed your first task!',
    unlocked: false,
    icon: 'CheckCircle2'
  },
  {
    id: 'first_subtask',
    title: 'Detail Oriented',
    description: 'Completed your first subtask!',
    unlocked: false,
    icon: 'ListTodo'
  },
  {
    id: 'streak_7',
    title: 'Weekly Wonder',
    description: 'Maintained a 7-day streak!',
    unlocked: false,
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
    unlocked: false,
    icon: 'Sword'
  },
  {
    id: 'early_bird',
    title: 'Early Bird',
    description: 'Completed a task before 7:00 AM.',
    unlocked: false,
    icon: 'Sunrise'
  },
  {
    id: 'night_owl',
    title: 'Night Owl',
    description: 'Completed a task after 10:00 PM.',
    unlocked: false,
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
];

export const CHALLENGE_TEMPLATES = [
  {
    title: 'Complete 3 tasks',
    type: 'complete_tasks' as const,
    target: 3,
    rewardXp: 20
  },
  {
    title: 'Finish your oldest pending task',
    type: 'complete_oldest' as const,
    target: 1,
    rewardXp: 20
  },
  {
    title: 'Complete 5 subtasks',
    type: 'complete_subtasks' as const,
    target: 5,
    rewardXp: 20
  },
  {
    title: 'Complete a Work task',
    type: 'complete_category' as const,
    target: 1,
    targetCategory: 'Work' as const,
    rewardXp: 20
  },
  {
    title: 'Complete a Fitness task',
    type: 'complete_category' as const,
    target: 1,
    targetCategory: 'Fitness' as const,
    rewardXp: 20
  },
  {
    title: 'Complete a Coding task',
    type: 'complete_category' as const,
    target: 1,
    targetCategory: 'Coding' as const,
    rewardXp: 20
  },
  {
    title: 'Maintain today\'s streak',
    type: 'maintain_streak' as const,
    target: 1,
    rewardXp: 20
  }
];
