import { create } from 'zustand';
import type { Task, SubTask, TaskCategory, TaskPriority, TaskRecurring, Achievement, FreezeUsage, HeatmapDay, DailyChallenge, UserSettings, MomentumScoreData } from '../types';
import { storageService } from '../services/storage';
import type { AppData } from '../services/storage';
import { seedData } from '../data/seed';
import { XP_VALUES, INITIAL_ACHIEVEMENTS, CHALLENGE_TEMPLATES } from '../constants';
import { format, differenceInDays, parseISO, subDays, isSameDay } from 'date-fns';

// Helper to trigger browser notifications
export const triggerBrowserNotification = (title: string, body: string) => {
  if (!('Notification' in window)) return;
  
  if (Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/logo.png' });
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then((permission) => {
      if (permission === 'granted') {
        new Notification(title, { body, icon: '/logo.png' });
      }
    });
  }
};

export interface ToastMessage {
  id: string;
  title: string;
  description: string;
  type: 'success' | 'info' | 'warning' | 'error' | 'xp' | 'achievement';
}

interface MomentumState {
  tasks: Task[];
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  productiveDays: number;
  categoryStreaks: Record<TaskCategory, number>;
  freezeTokens: number;
  freezeHistory: FreezeUsage[];
  recoveryMode: boolean;
  recoveryTasksCompletedToday: number;
  heatmapHistory: HeatmapDay[];
  dailyChallenge: DailyChallenge | null;
  achievements: Achievement[];
  settings: UserSettings;
  profile: {
    name: string;
    avatarUrl: string;
  };
  lastActiveDate: string; // YYYY-MM-DD
  toasts: ToastMessage[];

  // Actions
  addToast: (title: string, description: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
  
  // Tasks
  addTask: (taskData: {
    title: string;
    description: string;
    category: TaskCategory;
    priority: TaskPriority;
    dueDate: string;
    recurring: TaskRecurring;
    estimatedMinutes: number;
    subtasks?: string[];
  }) => void;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  duplicateTask: (id: string) => void;
  reorderTasks: (tasks: Task[]) => void;
  
  // Subtasks
  addSubtask: (taskId: string, title: string) => void;
  updateSubtask: (taskId: string, subtaskId: string, title: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  toggleSubtaskComplete: (taskId: string, subtaskId: string) => void;
  reorderSubtasks: (taskId: string, subtasks: SubTask[]) => void;
  
  // XP & Gamification
  awardXp: (amount: number, reason: string) => void;
  checkAchievements: () => void;
  
  // Daily Checks
  checkStreakDaily: () => void;
  generateDailyChallenge: (forceDate?: string) => void;
  updateChallengeProgress: (type: DailyChallenge['type'], count?: number, category?: TaskCategory) => void;
  
  // Settings & Utilities
  resetData: () => void;
  importData: (jsonDataStr: string) => boolean;
  exportData: () => string;
  updateSettings: (settings: Partial<UserSettings>) => void;
  updateProfile: (profile: Partial<{ name: string; avatarUrl: string }>) => void;
  
  // Selectors/Computations
  getMomentumScore: () => MomentumScoreData;
}

const getTodayDateStr = () => format(new Date(), 'yyyy-MM-dd');

// Default initial state if localStorage is empty
const getInitialState = (): AppData & { lastActiveDate: string } => {
  const loaded = storageService.loadData();
  if (loaded) {
    return {
      ...loaded,
      lastActiveDate: (loaded as any).lastActiveDate || getTodayDateStr()
    };
  }
  
  // Prepopulate with seedData for demo/first load experience
  return {
    ...seedData,
    lastActiveDate: getTodayDateStr()
  };
};

export const useMomentumStore = create<MomentumState>((set, get) => {
  const initialState = getInitialState();

  // Helper to sync changes to localStorage
  const syncStorage = (state: Partial<MomentumState>) => {
    const current = get();
    const dataToSave: AppData & { lastActiveDate: string } = {
      tasks: state.tasks !== undefined ? state.tasks : current.tasks,
      xp: state.xp !== undefined ? state.xp : current.xp,
      level: state.level !== undefined ? state.level : current.level,
      currentStreak: state.currentStreak !== undefined ? state.currentStreak : current.currentStreak,
      longestStreak: state.longestStreak !== undefined ? state.longestStreak : current.longestStreak,
      productiveDays: state.productiveDays !== undefined ? state.productiveDays : current.productiveDays,
      categoryStreaks: state.categoryStreaks !== undefined ? state.categoryStreaks : current.categoryStreaks,
      freezeTokens: state.freezeTokens !== undefined ? state.freezeTokens : current.freezeTokens,
      freezeHistory: state.freezeHistory !== undefined ? state.freezeHistory : current.freezeHistory,
      recoveryMode: state.recoveryMode !== undefined ? state.recoveryMode : current.recoveryMode,
      recoveryTasksCompletedToday: state.recoveryTasksCompletedToday !== undefined ? state.recoveryTasksCompletedToday : current.recoveryTasksCompletedToday,
      heatmapHistory: state.heatmapHistory !== undefined ? state.heatmapHistory : current.heatmapHistory,
      dailyChallenge: state.dailyChallenge !== undefined ? state.dailyChallenge : current.dailyChallenge,
      achievements: state.achievements !== undefined ? state.achievements : current.achievements,
      settings: state.settings !== undefined ? state.settings : current.settings,
      profile: state.profile !== undefined ? state.profile : current.profile,
      lastActiveDate: state.lastActiveDate !== undefined ? state.lastActiveDate : current.lastActiveDate
    };
    storageService.saveData(dataToSave as AppData);
  };

  return {
    ...initialState,
    toasts: [],

    addToast: (title, description, type = 'info') => {
      const id = Math.random().toString(36).substring(7);
      set((state) => ({
        toasts: [...state.toasts, { id, title, description, type }]
      }));
      // Auto-remove toast after 4s
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id)
        }));
      }, 4000);
    },

    removeToast: (id) => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id)
      }));
    },

    addTask: (taskData) => {
      const todayStr = getTodayDateStr();
      const newTask: Task = {
        id: 'task-' + Math.random().toString(36).substring(7),
        title: taskData.title,
        description: taskData.description,
        category: taskData.category,
        priority: taskData.priority,
        dueDate: taskData.dueDate || todayStr,
        completed: false,
        createdAt: todayStr,
        updatedAt: todayStr,
        recurring: taskData.recurring,
        estimatedMinutes: taskData.estimatedMinutes || 0,
        subtasks: (taskData.subtasks || []).map((title) => ({
          id: 'sub-' + Math.random().toString(36).substring(7),
          title,
          completed: false
        }))
      };

      set((state) => {
        const nextTasks = [...state.tasks, newTask];
        syncStorage({ tasks: nextTasks });
        return { tasks: nextTasks };
      });
      get().addToast('Task Created', `"${newTask.title}" added to ${newTask.category}`);
      get().checkAchievements();
    },

    updateTask: (id, updates) => {
      set((state) => {
        const nextTasks = state.tasks.map((t) =>
          t.id === id ? { ...t, ...updates, updatedAt: getTodayDateStr() } : t
        );
        syncStorage({ tasks: nextTasks });
        return { tasks: nextTasks };
      });
    },

    deleteTask: (id) => {
      set((state) => {
        const target = state.tasks.find((t) => t.id === id);
        const nextTasks = state.tasks.filter((t) => t.id !== id);
        syncStorage({ tasks: nextTasks });
        if (target) {
          get().addToast('Task Deleted', `"${target.title}" was removed`);
        }
        return { tasks: nextTasks };
      });
    },

    toggleTaskComplete: (id) => {
      const todayStr = getTodayDateStr();
      const now = new Date();
      const currentHour = now.getHours();

      set((state) => {
        const taskIndex = state.tasks.findIndex((t) => t.id === id);
        if (taskIndex === -1) return {};

        const task = state.tasks[taskIndex];
        const isCompleting = !task.completed;
        const completionDate = isCompleting ? todayStr : undefined;

        // Clone task and update completion status
        const updatedTask = {
          ...task,
          completed: isCompleting,
          completionDate,
          updatedAt: todayStr
        };

        const updatedTasks = state.tasks.map((t) => (t.id === id ? updatedTask : t));

        // 1. Handle Recurring Task Creation
        if (isCompleting && task.recurring !== 'None') {
          let nextDueDate = new Date(task.dueDate);
          if (task.recurring === 'Daily') {
            nextDueDate.setDate(nextDueDate.getDate() + 1);
          } else if (task.recurring === 'Weekly') {
            nextDueDate.setDate(nextDueDate.getDate() + 7);
          } else if (task.recurring === 'Monthly') {
            nextDueDate.setMonth(nextDueDate.getMonth() + 1);
          }

          const recurringCopy: Task = {
            ...task,
            id: 'task-' + Math.random().toString(36).substring(7),
            dueDate: format(nextDueDate, 'yyyy-MM-dd'),
            completed: false,
            createdAt: todayStr,
            updatedAt: todayStr,
            completionDate: undefined,
            subtasks: task.subtasks.map((st) => ({ ...st, id: 'sub-' + Math.random().toString(36).substring(7), completed: false }))
          };
          updatedTasks.push(recurringCopy);
        }

        // 2. Heatmap Update
        let updatedHeatmap = [...state.heatmapHistory];
        const existingDayIndex = updatedHeatmap.findIndex((day) => day.date === todayStr);

        let isNewProductiveDay = false;
        let xpGained = 0;

        if (isCompleting) {
          xpGained += XP_VALUES.TASK_COMPLETE;
          
          if (existingDayIndex !== -1) {
            const day = updatedHeatmap[existingDayIndex];
            const updatedCategories = day.categories.includes(task.category)
              ? day.categories
              : [...day.categories, task.category];
            updatedHeatmap[existingDayIndex] = {
              ...day,
              count: day.count + 1,
              categories: updatedCategories,
              xpEarned: day.xpEarned + XP_VALUES.TASK_COMPLETE
            };
          } else {
            isNewProductiveDay = true;
            updatedHeatmap.push({
              date: todayStr,
              count: 1,
              categories: [task.category],
              xpEarned: XP_VALUES.TASK_COMPLETE
            });
          }
        } else {
          // Uncompleting
          xpGained -= XP_VALUES.TASK_COMPLETE;
          if (existingDayIndex !== -1) {
            const day = updatedHeatmap[existingDayIndex];
            const nextCount = Math.max(0, day.count - 1);
            updatedHeatmap[existingDayIndex] = {
              ...day,
              count: nextCount,
              xpEarned: Math.max(0, day.xpEarned - XP_VALUES.TASK_COMPLETE)
            };
            if (nextCount === 0) {
              // Day no longer productive
              isNewProductiveDay = false; // We might decrement productive days below
            }
          }
        }

        // 3. Productive Days & Freezes Earning
        let nextProductiveDays = state.productiveDays;
        let nextFreezeTokens = state.freezeTokens;
        
        if (isCompleting && isNewProductiveDay) {
          const wasProductiveBefore = state.heatmapHistory.find((d) => d.date === todayStr && d.count > 0);
          if (!wasProductiveBefore) {
            nextProductiveDays += 1;
            if (nextProductiveDays > 0 && nextProductiveDays % 14 === 0) {
              nextFreezeTokens += 1;
              setTimeout(() => {
                get().addToast('Streak Freeze Earned!', 'You earned a freeze token for 14 productive days.', 'success');
                triggerBrowserNotification('Streak Freeze Earned!', 'You earned a freeze token for 14 productive days.');
              }, 100);
            }
          }
        }

        // 4. Streak Calculation
        let nextCurrentStreak = state.currentStreak;
        let nextLongestStreak = state.longestStreak;
        let nextRecoveryMode = state.recoveryMode;
        let nextRecoveryTasks = state.recoveryTasksCompletedToday;
        let nextCategoryStreaks = { ...state.categoryStreaks };

        if (isCompleting) {
          // Check if this is the first task completed today
          const todayCompletions = state.heatmapHistory.find((d) => d.date === todayStr)?.count || 0;
          const isFirstCompletionToday = todayCompletions === 0;

          if (nextRecoveryMode) {
            // Under recovery mode
            nextRecoveryTasks += 1;
            if (nextRecoveryTasks >= 2) {
              nextRecoveryMode = false;
              nextRecoveryTasks = 0;
              // Restore and extend streak
              nextCurrentStreak = nextCurrentStreak + 1;
              nextLongestStreak = Math.max(nextLongestStreak, nextCurrentStreak);
              xpGained += XP_VALUES.MOMENTUM_RECOVERY;
              
              // Increment category streaks
              nextCategoryStreaks[task.category] = (nextCategoryStreaks[task.category] || 0) + 1;

              setTimeout(() => {
                get().addToast('Streak Recovered!', 'Great job! You saved your streak and earned +25 XP.', 'success');
                triggerBrowserNotification('Streak Recovered!', 'Great job! You saved your streak.');
                // Unlock Recovery Master achievement
                const updatedAchievements = get().achievements.map((ach) =>
                  ach.id === 'recovery_master' ? { ...ach, unlocked: true, unlockedAt: getTodayDateStr() } : ach
                );
                set({ achievements: updatedAchievements });
                syncStorage({ achievements: updatedAchievements });
              }, 100);
            }
          } else if (isFirstCompletionToday) {
            // Regular streak extend
            // Check if active yesterday
            const yesterdayStr = format(subDays(new Date(), 1), 'yyyy-MM-dd');
            const yesterdayCompleted = state.heatmapHistory.find((d) => d.date === yesterdayStr && d.count > 0);
            const yesterdayFrozen = state.freezeHistory.find((f) => f.date === yesterdayStr);

            if (state.currentStreak === 0 || yesterdayCompleted || yesterdayFrozen) {
              nextCurrentStreak += 1;
              nextLongestStreak = Math.max(nextLongestStreak, nextCurrentStreak);
            } else {
              // Yesterday was missed and not frozen, and they didn't enter recovery mode yet.
              // Wait! If they complete a task today, and yesterday was missed, normally they enter recovery mode.
              // So if they complete a task today, we set recovery progress to 1, and recovery mode to true!
              nextRecoveryMode = true;
              nextRecoveryTasks = 1;
            }

            // Category streak
            nextCategoryStreaks[task.category] = (nextCategoryStreaks[task.category] || 0) + 1;
          } else {
            // Already completed tasks today, just increment category streak if first of this category today
            const categoryCompletedToday = state.tasks.some(
              (t) => t.id !== id && t.completed && t.completionDate === todayStr && t.category === task.category
            );
            if (!categoryCompletedToday) {
              nextCategoryStreaks[task.category] = (nextCategoryStreaks[task.category] || 0) + 1;
            }
          }

          // Check time-based achievements
          setTimeout(() => {
            const updatedAchievements = [...get().achievements];
            let achChanged = false;

            if (currentHour < 7 && !updatedAchievements.find((a) => a.id === 'early_bird')?.unlocked) {
              const idx = updatedAchievements.findIndex((a) => a.id === 'early_bird');
              updatedAchievements[idx] = { ...updatedAchievements[idx], unlocked: true, unlockedAt: todayStr };
              achChanged = true;
              get().addToast('Achievement Unlocked!', 'Early Bird (Completed a task before 7 AM)', 'achievement');
            }
            if (currentHour >= 22 && !updatedAchievements.find((a) => a.id === 'night_owl')?.unlocked) {
              const idx = updatedAchievements.findIndex((a) => a.id === 'night_owl');
              updatedAchievements[idx] = { ...updatedAchievements[idx], unlocked: true, unlockedAt: todayStr };
              achChanged = true;
              get().addToast('Achievement Unlocked!', 'Night Owl (Completed a task after 10 PM)', 'achievement');
            }

            // Weekend warrior check
            const dayOfWeek = now.getDay(); // 0 is Sunday, 6 is Saturday
            if (dayOfWeek === 0 || dayOfWeek === 6) {
              // check if completed task on the other weekend day
              const otherDayOfWeek = dayOfWeek === 6 ? 0 : 6;
              const dateDiff = dayOfWeek === 6 ? 1 : -1;
              const otherDateStr = format(subDays(now, dateDiff), 'yyyy-MM-dd');
              const completedOtherDay = get().heatmapHistory.some((d) => d.date === otherDateStr && d.count > 0);
              
              if (completedOtherDay && !updatedAchievements.find((a) => a.id === 'weekend_warrior')?.unlocked) {
                const idx = updatedAchievements.findIndex((a) => a.id === 'weekend_warrior');
                updatedAchievements[idx] = { ...updatedAchievements[idx], unlocked: true, unlockedAt: todayStr };
                achChanged = true;
                get().addToast('Achievement Unlocked!', 'Weekend Warrior (Active Sat & Sun)', 'achievement');
              }
            }

            if (achChanged) {
              set({ achievements: updatedAchievements });
              syncStorage({ achievements: updatedAchievements });
            }
          }, 100);
        } else {
          // Uncompleting a task today
          // Decrement category streak
          nextCategoryStreaks[task.category] = Math.max(0, (nextCategoryStreaks[task.category] || 1) - 1);
          
          if (nextRecoveryMode) {
            nextRecoveryTasks = Math.max(0, nextRecoveryTasks - 1);
          } else {
            // Check if today has NO completions left
            const todayCompletions = updatedHeatmap.find((d) => d.date === todayStr)?.count || 0;
            if (todayCompletions === 0 && nextCurrentStreak > 0) {
              nextCurrentStreak = Math.max(0, nextCurrentStreak - 1);
            }
          }
        }

        // Apply XP Award
        setTimeout(() => {
          if (xpGained !== 0) {
            get().awardXp(xpGained, isCompleting ? 'Task Completed' : 'Task Uncompleted');
          }
          // Update challenge progress
          if (isCompleting) {
            get().updateChallengeProgress('complete_tasks', 1);
            get().updateChallengeProgress('complete_category', 1, task.category);
            
            // Check oldest task challenge
            const pendingTasksSortedByAge = [...get().tasks]
              .filter((t) => !t.completed)
              .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
            if (pendingTasksSortedByAge.length > 0 && pendingTasksSortedByAge[0].id === task.id) {
              get().updateChallengeProgress('complete_oldest', 1);
            }

            // Streak challenge
            if (nextCurrentStreak > state.currentStreak) {
              get().updateChallengeProgress('maintain_streak', 1);
            }
          }
        }, 10);

        const nextState = {
          tasks: updatedTasks,
          heatmapHistory: updatedHeatmap,
          productiveDays: nextProductiveDays,
          freezeTokens: nextFreezeTokens,
          currentStreak: nextCurrentStreak,
          longestStreak: nextLongestStreak,
          recoveryMode: nextRecoveryMode,
          recoveryTasksCompletedToday: nextRecoveryTasks,
          categoryStreaks: nextCategoryStreaks
        };

        syncStorage(nextState);
        return nextState;
      });
    },

    duplicateTask: (id) => {
      set((state) => {
        const task = state.tasks.find((t) => t.id === id);
        if (!task) return {};

        const dup: Task = {
          ...task,
          id: 'task-' + Math.random().toString(36).substring(7),
          title: `${task.title} (Copy)`,
          completed: false,
          completionDate: undefined,
          createdAt: getTodayDateStr(),
          updatedAt: getTodayDateStr(),
          subtasks: task.subtasks.map((st) => ({
            ...st,
            id: 'sub-' + Math.random().toString(36).substring(7),
            completed: false
          }))
        };

        const nextTasks = [...state.tasks, dup];
        syncStorage({ tasks: nextTasks });
        return { tasks: nextTasks };
      });
      get().addToast('Task Duplicated', 'A copy of the task was added');
    },

    reorderTasks: (tasks) => {
      set({ tasks });
      syncStorage({ tasks });
    },

    addSubtask: (taskId, title) => {
      const subtask: SubTask = {
        id: 'sub-' + Math.random().toString(36).substring(7),
        title,
        completed: false
      };

      set((state) => {
        const nextTasks = state.tasks.map((t) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subtasks: [...t.subtasks, subtask],
            updatedAt: getTodayDateStr()
          };
        });
        syncStorage({ tasks: nextTasks });
        return { tasks: nextTasks };
      });
      get().addToast('Subtask Added', `"${title}" added`);
      get().checkAchievements();
    },

    updateSubtask: (taskId, subtaskId, title) => {
      set((state) => {
        const nextTasks = state.tasks.map((t) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subtasks: t.subtasks.map((st) => (st.id === subtaskId ? { ...st, title } : st)),
            updatedAt: getTodayDateStr()
          };
        });
        syncStorage({ tasks: nextTasks });
        return { tasks: nextTasks };
      });
    },

    deleteSubtask: (taskId, subtaskId) => {
      set((state) => {
        const nextTasks = state.tasks.map((t) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subtasks: t.subtasks.filter((st) => st.id !== subtaskId),
            updatedAt: getTodayDateStr()
          };
        });
        syncStorage({ tasks: nextTasks });
        return { tasks: nextTasks };
      });
    },

    toggleSubtaskComplete: (taskId, subtaskId) => {
      set((state) => {
        let subtaskTitle = '';
        let wasCompleted = false;
        
        const nextTasks = state.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const updatedSubtasks = t.subtasks.map((st) => {
            if (st.id === subtaskId) {
              subtaskTitle = st.title;
              wasCompleted = !st.completed;
              return { ...st, completed: wasCompleted };
            }
            return st;
          });
          return {
            ...t,
            subtasks: updatedSubtasks,
            updatedAt: getTodayDateStr()
          };
        });

        syncStorage({ tasks: nextTasks });

        // Award XP
        setTimeout(() => {
          const xpVal = wasCompleted ? XP_VALUES.SUBTASK_COMPLETE : -XP_VALUES.SUBTASK_COMPLETE;
          get().awardXp(xpVal, wasCompleted ? 'Subtask Completed' : 'Subtask Uncompleted');
          if (wasCompleted) {
            get().updateChallengeProgress('complete_subtasks', 1);
          }
        }, 10);

        return { tasks: nextTasks };
      });
    },

    reorderSubtasks: (taskId, subtasks) => {
      set((state) => {
        const nextTasks = state.tasks.map((t) => {
          if (t.id !== taskId) return t;
          return { ...t, subtasks, updatedAt: getTodayDateStr() };
        });
        syncStorage({ tasks: nextTasks });
        return { tasks: nextTasks };
      });
    },

    awardXp: (amount, reason) => {
      set((state) => {
        let nextXp = state.xp + amount;
        let nextLevel = state.level;
        let leveledUp = false;

        if (amount > 0) {
          let xpNeeded = nextLevel * nextLevel * 100;
          while (nextXp >= xpNeeded) {
            nextXp -= xpNeeded;
            nextLevel += 1;
            leveledUp = true;
            xpNeeded = nextLevel * nextLevel * 100;
          }
        } else if (nextXp < 0) {
          // Prevent XP dropping below 0
          nextXp = 0;
        }

        if (leveledUp) {
          // Run actions for Level Up
          setTimeout(() => {
            get().addToast('Level Up!', `Congratulations, you reached Level ${nextLevel}!`, 'success');
            triggerBrowserNotification('Level Up!', `Congratulations, you reached Level ${nextLevel}!`);
            get().checkAchievements();
          }, 150);
        }

        if (amount !== 0) {
          const sign = amount > 0 ? '+' : '';
          get().addToast(`${sign}${amount} XP`, reason, 'xp');
        }

        const nextState = { xp: nextXp, level: nextLevel };
        syncStorage(nextState);
        return nextState;
      });
    },

    checkAchievements: () => {
      const todayStr = getTodayDateStr();
      set((state) => {
        const completedTasksCount = state.tasks.filter((t) => t.completed).length;
        const completedSubtasksCount = state.tasks.reduce(
          (sum, t) => sum + t.subtasks.filter((st) => st.completed).length,
          0
        );

        let achUnlockedCount = 0;
        const nextAchievements = state.achievements.map((ach) => {
          if (ach.unlocked) return ach;

          let shouldUnlock = false;
          switch (ach.id) {
            case 'first_task':
              shouldUnlock = completedTasksCount >= 1;
              break;
            case 'first_subtask':
              shouldUnlock = completedSubtasksCount >= 1;
              break;
            case 'streak_7':
              shouldUnlock = state.currentStreak >= 7;
              break;
            case 'streak_30':
              shouldUnlock = state.currentStreak >= 30;
              break;
            case 'tasks_100':
              shouldUnlock = completedTasksCount >= 100;
              break;
            case 'momentum_legend':
              shouldUnlock = state.level >= 10;
              break;
            default:
              break;
          }

          if (shouldUnlock) {
            achUnlockedCount += 1;
            setTimeout(() => {
              get().addToast('Achievement Unlocked!', `${ach.title} (${ach.description})`, 'achievement');
              triggerBrowserNotification('Achievement Unlocked!', `${ach.title}: ${ach.description}`);
            }, achUnlockedCount * 300);
            return { ...ach, unlocked: true, unlockedAt: todayStr };
          }
          return ach;
        });

        if (achUnlockedCount > 0) {
          syncStorage({ achievements: nextAchievements });
          return { achievements: nextAchievements };
        }
        return {};
      });
    },

    generateDailyChallenge: (forceDate) => {
      const todayStr = forceDate || getTodayDateStr();
      set((state) => {
        // Check if a challenge for today already exists
        if (state.dailyChallenge && state.dailyChallenge.date === todayStr) {
          return {};
        }

        // Generate challenge template
        const randTemplate = CHALLENGE_TEMPLATES[Math.floor(Math.random() * CHALLENGE_TEMPLATES.length)];
        
        let initialProgress = 0;
        
        // Calculate initial progress based on tasks completed today
        if (randTemplate.type === 'complete_tasks') {
          initialProgress = state.tasks.filter((t) => t.completed && t.completionDate === todayStr).length;
        } else if (randTemplate.type === 'complete_subtasks') {
          initialProgress = state.tasks.reduce(
            (sum, t) => sum + t.subtasks.filter((st) => st.completed && t.completionDate === todayStr).length,
            0
          );
        } else if (randTemplate.type === 'complete_category' && randTemplate.targetCategory) {
          initialProgress = state.tasks.filter(
            (t) => t.completed && t.completionDate === todayStr && t.category === randTemplate.targetCategory
          ).length;
        } else if (randTemplate.type === 'maintain_streak') {
          const hasStreakToday = state.heatmapHistory.find((d) => d.date === todayStr && d.count > 0);
          initialProgress = hasStreakToday ? 1 : 0;
        }

        const dailyChallenge: DailyChallenge = {
          id: 'challenge-' + todayStr,
          title: randTemplate.title,
          type: randTemplate.type,
          target: randTemplate.target,
          progress: Math.min(initialProgress, randTemplate.target),
          completed: initialProgress >= randTemplate.target,
          rewardXp: randTemplate.rewardXp,
          date: todayStr,
          targetCategory: (randTemplate as any).targetCategory
        };

        syncStorage({ dailyChallenge });
        return { dailyChallenge };
      });
    },

    updateChallengeProgress: (type, count = 1, category) => {
      set((state) => {
        const challenge = state.dailyChallenge;
        if (!challenge || challenge.completed || challenge.type !== type) return {};
        if (type === 'complete_category' && challenge.targetCategory !== category) return {};

        const nextProgress = Math.min(challenge.progress + count, challenge.target);
        const nextCompleted = nextProgress >= challenge.target;

        const updatedChallenge = {
          ...challenge,
          progress: nextProgress,
          completed: nextCompleted
        };

        if (nextCompleted) {
          setTimeout(() => {
            get().awardXp(challenge.rewardXp, 'Daily Challenge Completed');
            get().addToast('Daily Challenge Complete!', `"${challenge.title}" done! +${challenge.rewardXp} XP`, 'success');
            triggerBrowserNotification('Daily Challenge Complete!', `You earned +${challenge.rewardXp} XP`);
          }, 50);
        }

        syncStorage({ dailyChallenge: updatedChallenge });
        return { dailyChallenge: updatedChallenge };
      });
    },

    checkStreakDaily: () => {
      const todayStr = getTodayDateStr();
      const lastActive = get().lastActiveDate;
      if (lastActive === todayStr) {
        // Challenge auto refresh check
        get().generateDailyChallenge(todayStr);
        return;
      }

      set((state) => {
        const daysDiff = differenceInDays(parseISO(todayStr), parseISO(lastActive));
        let nextCurrentStreak = state.currentStreak;
        let nextFreezeTokens = state.freezeTokens;
        let nextFreezeHistory = [...state.freezeHistory];
        let nextRecoveryMode = state.recoveryMode;
        let nextRecoveryTasks = state.recoveryTasksCompletedToday;

        if (daysDiff === 1) {
          // Just missed 1 day (yesterday)
          const yesterdayStr = format(subDays(new Date(), 1), 'yyyy-MM-dd');
          const yesterdayActive = state.heatmapHistory.find((h) => h.date === yesterdayStr && h.count > 0);

          if (!yesterdayActive) {
            // Yesterday was missed!
            if (nextRecoveryMode) {
              // Failed recovery from the day before
              nextCurrentStreak = 0;
              nextRecoveryMode = false;
              nextRecoveryTasks = 0;
              setTimeout(() => {
                get().addToast('Streak Broken', 'You did not complete recovery yesterday. Streak reset.', 'error');
              }, 100);
            } else if (nextFreezeTokens > 0) {
              // Apply automatic freeze
              nextFreezeTokens -= 1;
              nextFreezeHistory.push({
                date: yesterdayStr,
                reason: 'Automatic freeze applied due to no activity yesterday'
              });
              setTimeout(() => {
                get().addToast('Streak Frozen', 'A streak freeze token was automatically used to preserve your streak.', 'info');
              }, 100);
            } else {
              // Enter Recovery Mode
              nextRecoveryMode = true;
              nextRecoveryTasks = 0;
              setTimeout(() => {
                get().addToast('Recovery Mode Active!', 'You missed yesterday. Complete 2 tasks today to recover your streak!', 'warning');
                triggerBrowserNotification('Streak Recovery Active!', 'Complete 2 tasks today to recover your streak.');
              }, 100);
            }
          } else {
            // Yesterday was active, streak is fine
            if (nextRecoveryMode) {
              // They were in recovery mode but they completed a task yesterday...
              // Wait, if yesterday was active, and yesterday they completed a task, did they exit recovery?
              // The recovery tasks check runs instantly during task toggle, so this would already be resolved.
            }
          }
        } else if (daysDiff > 1) {
          // Missed multiple days
          // Count how many days missed
          let daysToFreeze = daysDiff - 1;
          let freezesUsed = 0;

          for (let i = 1; i <= daysToFreeze; i++) {
            if (nextFreezeTokens > 0) {
              nextFreezeTokens -= 1;
              freezesUsed += 1;
              const freezeDate = format(subDays(new Date(), i), 'yyyy-MM-dd');
              nextFreezeHistory.push({
                date: freezeDate,
                reason: `Automatic freeze applied for inactive day (${freezeDate})`
              });
            }
          }

          if (freezesUsed < daysToFreeze) {
            // Not enough freezes, streak breaks
            nextCurrentStreak = 0;
            nextRecoveryMode = false;
            nextRecoveryTasks = 0;
            setTimeout(() => {
              get().addToast('Streak Reset', `You missed ${daysDiff} days. Streak has been reset.`, 'error');
            }, 100);
          } else {
            setTimeout(() => {
              get().addToast('Streak Frozen', `Used ${freezesUsed} freeze token(s) to preserve your streak.`, 'info');
            }, 100);
          }
        }

        // Update active date
        const nextState = {
          currentStreak: nextCurrentStreak,
          freezeTokens: nextFreezeTokens,
          freezeHistory: nextFreezeHistory,
          recoveryMode: nextRecoveryMode,
          recoveryTasksCompletedToday: nextRecoveryTasks,
          lastActiveDate: todayStr
        };

        syncStorage(nextState);
        
        // Generate new challenge
        setTimeout(() => {
          get().generateDailyChallenge(todayStr);
        }, 50);

        return nextState;
      });
    },

    resetData: () => {
      storageService.clearData();
      // Reset state variables to base defaults
      set({
        tasks: [],
        xp: 0,
        level: 1,
        currentStreak: 0,
        longestStreak: 0,
        productiveDays: 0,
        categoryStreaks: {
          Coding: 0,
          Reading: 0,
          Fitness: 0,
          Learning: 0,
          Personal: 0,
          Work: 0
        },
        freezeTokens: 0,
        freezeHistory: [],
        recoveryMode: false,
        recoveryTasksCompletedToday: 0,
        heatmapHistory: [],
        dailyChallenge: null,
        achievements: INITIAL_ACHIEVEMENTS.map((a) => ({ ...a, unlocked: false, unlockedAt: undefined })),
        settings: { theme: 'dark' },
        profile: { name: 'New User', avatarUrl: '' },
        lastActiveDate: getTodayDateStr(),
        toasts: []
      });
      get().addToast('Reset Complete', 'All local data has been cleared.', 'info');
      
      // Sync fresh defaults
      const current = get();
      storageService.saveData({
        tasks: current.tasks,
        xp: current.xp,
        level: current.level,
        currentStreak: current.currentStreak,
        longestStreak: current.longestStreak,
        productiveDays: current.productiveDays,
        categoryStreaks: current.categoryStreaks,
        freezeTokens: current.freezeTokens,
        freezeHistory: current.freezeHistory,
        recoveryMode: current.recoveryMode,
        recoveryTasksCompletedToday: current.recoveryTasksCompletedToday,
        heatmapHistory: current.heatmapHistory,
        dailyChallenge: current.dailyChallenge,
        achievements: current.achievements,
        settings: current.settings,
        profile: current.profile
      });
    },

    importData: (jsonDataStr) => {
      const success = storageService.importData(jsonDataStr);
      if (success) {
        const loaded = storageService.loadData();
        if (loaded) {
          set({
            ...loaded,
            lastActiveDate: (loaded as any).lastActiveDate || getTodayDateStr()
          });
          get().addToast('Data Imported', 'Your backup was successfully restored.', 'success');
          return true;
        }
      }
      get().addToast('Import Failed', 'The backup file is invalid.', 'error');
      return false;
    },

    exportData: () => {
      return storageService.exportData();
    },

    updateSettings: (settings) => {
      set((state) => {
        const nextSettings = { ...state.settings, ...settings };
        syncStorage({ settings: nextSettings });
        return { settings: nextSettings };
      });
    },

    updateProfile: (profile) => {
      set((state) => {
        const nextProfile = { ...state.profile, ...profile };
        syncStorage({ profile: nextProfile });
        return { profile: nextProfile };
      });
    },

    getMomentumScore: () => {
      const { tasks, currentStreak, longestStreak, heatmapHistory } = get();
      
      // 1. Consistency: % of days active out of last 30 days
      const last30Days = Array.from({ length: 30 }, (_, i) => {
        return format(subDays(new Date(), i), 'yyyy-MM-dd');
      });
      
      const activeDaysCount = last30Days.filter((date) =>
        heatmapHistory.some((h) => h.date === date && h.count > 0)
      ).length;
      const consistencyScore = (activeDaysCount / 30) * 100;

      // 2. Completion rate: completed / total tasks (over all time)
      const totalTasksCount = tasks.length;
      const completedTasksCount = tasks.filter((t) => t.completed).length;
      const completionRateScore = totalTasksCount > 0 ? (completedTasksCount / totalTasksCount) * 100 : 100;

      // 3. Streak performance: current vs longest ratio
      const streakPerformanceScore = longestStreak > 0 ? (currentStreak / longestStreak) * 100 : 0;

      // 4. Challenge participation (estimate based on level vs achievements, or average task load)
      // We'll calculate a mock challenge participation based on completed achievements count out of total achievements
      const totalAchievements = get().achievements.length;
      const unlockedAchievements = get().achievements.filter((a) => a.unlocked).length;
      const challengeScore = totalAchievements > 0 ? (unlockedAchievements / totalAchievements) * 100 : 100;

      // Weightings:
      // 40% consistency
      // 25% completion rate
      // 20% streak performance
      // 15% challenge participation
      const score = Math.round(
        consistencyScore * 0.40 +
        completionRateScore * 0.25 +
        streakPerformanceScore * 0.20 +
        challengeScore * 0.15
      );

      // Trend assessment
      // Compare active days in the last 15 days vs. the 15 days before that
      const last15Days = last30Days.slice(0, 15);
      const prev15Days = last30Days.slice(15, 30);
      
      const activeLast15 = last15Days.filter((date) =>
        heatmapHistory.some((h) => h.date === date && h.count > 0)
      ).length;
      const activePrev15 = prev15Days.filter((date) =>
        heatmapHistory.some((h) => h.date === date && h.count > 0)
      ).length;
      
      const trend = activeLast15 > activePrev15 ? 'up' : activeLast15 < activePrev15 ? 'down' : 'stable';

      // Generate suggestions
      const suggestions: string[] = [];
      
      if (consistencyScore < 50) {
        suggestions.push("Try completing at least one short task a day to build habit stability.");
      }
      if (completionRateScore < 70) {
        suggestions.push("You have several open tasks. Try breaking them down into smaller subtasks to complete them faster.");
      }
      if (currentStreak < longestStreak * 0.5) {
        suggestions.push("You are capable of maintaining a longer streak! Protect it using Streak Freezes.");
      }
      
      // Custom category feedback
      // Find category with lowest completion or frequency
      const categoryCounts = tasks.reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const lowestCat = Object.entries(categoryCounts).sort((a, b) => a[1] - b[1])[0];
      if (lowestCat) {
        suggestions.push(`You tend to work less on ${lowestCat[0]} tasks. Dedicate 15 minutes to this category tomorrow.`);
      }

      // Day of week analysis
      // Count completions by day of week
      const weekdayCompletions = heatmapHistory.reduce((acc, day) => {
        try {
          const date = parseISO(day.date);
          const dayName = format(date, 'EEEE');
          acc[dayName] = (acc[dayName] || 0) + day.count;
        } catch (_) {}
        return acc;
      }, {} as Record<string, number>);

      const peakDay = Object.entries(weekdayCompletions).sort((a, b) => b[1] - a[1])[0];
      if (peakDay) {
        suggestions.push(`You are most productive on ${peakDay[0]}s! Harness this momentum for high-priority tasks.`);
      }

      // Default baseline suggestions
      if (suggestions.length === 0) {
        suggestions.push("Your momentum is outstanding! Keep it up and target new achievements.");
        suggestions.push("Check daily challenges to maximize XP gains.");
      }

      return {
        score: Math.min(100, Math.max(10, score)), // keep score in 10-100 bounds
        trend,
        suggestions: suggestions.slice(0, 3) // Return top 3 suggestions
      };
    }
  };
});
