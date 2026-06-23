import type { Task, Achievement, FreezeUsage, HeatmapDay, DailyChallenge, UserSettings } from '../types';

export interface AppData {
  tasks: Task[];
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  productiveDays: number;
  categoryStreaks: Record<string, number>;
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
}

const STORAGE_KEY = 'momentum_app_data';

export const storageService = {
  saveData(data: AppData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving data to LocalStorage:', error);
    }
  },

  loadData(): AppData | null {
    try {
      const dataStr = localStorage.getItem(STORAGE_KEY);
      if (!dataStr) return null;
      return JSON.parse(dataStr) as AppData;
    } catch (error) {
      console.error('Error loading data from LocalStorage:', error);
      return null;
    }
  },

  clearData(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing LocalStorage data:', error);
    }
  },

  exportData(): string {
    const data = this.loadData();
    return data ? JSON.stringify(data, null, 2) : '';
  },

  importData(jsonDataStr: string): boolean {
    try {
      const parsed = JSON.parse(jsonDataStr);
      // Basic validation check
      if (
        parsed &&
        typeof parsed.xp === 'number' &&
        Array.isArray(parsed.tasks) &&
        typeof parsed.currentStreak === 'number'
      ) {
        this.saveData(parsed as AppData);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to import JSON data:', error);
      return false;
    }
  }
};
