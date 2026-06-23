// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useMomentumStore } from '../store/useMomentumStore';
import { format, subDays } from 'date-fns';

const getTodayDateStr = () => format(new Date(), 'yyyy-MM-dd');

describe('Momentum Consistency Platform Business Logic Tests', () => {
  beforeEach(() => {
    // Reset Zustand store state before each test
    const store = useMomentumStore.getState();
    store.resetData();
  });

  it('should initialize with default states', () => {
    const state = useMomentumStore.getState();
    expect(state.level).toBe(1);
    expect(state.xp).toBe(0);
    expect(state.currentStreak).toBe(0);
    expect(state.tasks).toHaveLength(0);
    expect(state.recoveryMode).toBe(false);
  });

  it('should support Task CRUD operations', () => {
    const store = useMomentumStore.getState();
    
    // Create task
    store.addTask({
      title: 'Test Task 1',
      description: 'Test description',
      category: 'Coding',
      priority: 'High',
      dueDate: getTodayDateStr(),
      recurring: 'None',
      estimatedMinutes: 30,
      subtasks: ['Subtask 1', 'Subtask 2']
    });

    let state = useMomentumStore.getState();
    expect(state.tasks).toHaveLength(1);
    expect(state.tasks[0].title).toBe('Test Task 1');
    expect(state.tasks[0].subtasks).toHaveLength(2);
    expect(state.tasks[0].completed).toBe(false);

    const taskId = state.tasks[0].id;

    // Update task
    store.updateTask(taskId, { title: 'Updated Task Title', priority: 'Low' });
    state = useMomentumStore.getState();
    expect(state.tasks[0].title).toBe('Updated Task Title');
    expect(state.tasks[0].priority).toBe('Low');

    // Duplicate task
    store.duplicateTask(taskId);
    state = useMomentumStore.getState();
    expect(state.tasks).toHaveLength(2);
    expect(state.tasks[1].title).toContain('Copy');

    // Delete task
    store.deleteTask(taskId);
    state = useMomentumStore.getState();
    expect(state.tasks).toHaveLength(1); // Only duplicated task remains
  });

  it('should support Subtask operations and progress updates', () => {
    const store = useMomentumStore.getState();
    
    store.addTask({
      title: 'Task with Subtasks',
      description: '',
      category: 'Work',
      priority: 'Medium',
      dueDate: getTodayDateStr(),
      recurring: 'None',
      estimatedMinutes: 20,
      subtasks: ['Sub 1']
    });

    let state = useMomentumStore.getState();
    const taskId = state.tasks[0].id;
    const subtaskId = state.tasks[0].subtasks[0].id;

    // Add subtask
    store.addSubtask(taskId, 'Sub 2');
    state = useMomentumStore.getState();
    expect(state.tasks[0].subtasks).toHaveLength(2);

    // Toggle subtask complete and check XP (+3 XP)
    store.toggleSubtaskComplete(taskId, subtaskId);
    state = useMomentumStore.getState();
    expect(state.tasks[0].subtasks[0].completed).toBe(true);
    expect(state.xp).toBe(3); // +3 XP from subtask completion

    // Delete subtask
    const subtask2Id = state.tasks[0].subtasks[1].id;
    store.deleteSubtask(taskId, subtask2Id);
    state = useMomentumStore.getState();
    expect(state.tasks[0].subtasks).toHaveLength(1);
  });

  it('should handle XP gains and level progression', () => {
    const store = useMomentumStore.getState();
    
    // Level 1 needs: 1 * 1 * 100 = 100 XP to reach Level 2
    store.awardXp(80, 'Initial boost');
    let state = useMomentumStore.getState();
    expect(state.level).toBe(1);
    expect(state.xp).toBe(80);

    // Reaching 100 XP should level up to Level 2
    store.awardXp(30, 'Level up boost');
    state = useMomentumStore.getState();
    expect(state.level).toBe(2);
    // 80 + 30 = 110 XP. 110 - 100 = 10 XP remaining in Level 2
    expect(state.xp).toBe(10);
  });

  it('should handle Streak Freeze Token acquisition', () => {
    const store = useMomentumStore.getState();
    
    // Earning 1 freeze token every 14 productive days
    // Manually adjust productiveDays in state to 13
    useMomentumStore.setState({ productiveDays: 13, freezeTokens: 0 });
    
    // Complete a task on a new day to make it productive day 14
    store.addTask({
      title: 'Consistency task',
      description: '',
      category: 'Fitness',
      priority: 'Low',
      dueDate: getTodayDateStr(),
      recurring: 'None',
      estimatedMinutes: 10
    });
    
    const taskId = useMomentumStore.getState().tasks[0].id;
    store.toggleTaskComplete(taskId);
    
    const state = useMomentumStore.getState();
    expect(state.productiveDays).toBe(14);
    expect(state.freezeTokens).toBe(1); // 1 token awarded!
  });

  it('should activate Recovery Mode when yesterday is missed without freezes', () => {
    const store = useMomentumStore.getState();
    
    // Set streak to 5 and last active to yesterday (simulated)
    // Then call checkStreakDaily simulating today as active
    const twoDaysAgoStr = format(subDays(new Date(), 2), 'yyyy-MM-dd');
    useMomentumStore.setState({
      currentStreak: 5,
      lastActiveDate: twoDaysAgoStr,
      freezeTokens: 0,
      recoveryMode: false
    });

    store.checkStreakDaily();
    
    const state = useMomentumStore.getState();
    expect(state.recoveryMode).toBe(true);
    expect(state.recoveryTasksCompletedToday).toBe(0);
    expect(state.currentStreak).toBe(5); // Streak preserved during recovery window
  });

  it('should restore streak in Recovery Mode when 2 tasks are completed', () => {
    const store = useMomentumStore.getState();
    
    // Set state directly in Recovery Mode
    useMomentumStore.setState({
      currentStreak: 5,
      recoveryMode: true,
      recoveryTasksCompletedToday: 0
    });

    // Add 2 tasks
    store.addTask({ title: 'R1', description: '', category: 'Personal', priority: 'Medium', dueDate: getTodayDateStr(), recurring: 'None', estimatedMinutes: 10 });
    store.addTask({ title: 'R2', description: '', category: 'Personal', priority: 'Medium', dueDate: getTodayDateStr(), recurring: 'None', estimatedMinutes: 10 });

    const tasks = useMomentumStore.getState().tasks;
    
    // Complete 1st task
    store.toggleTaskComplete(tasks[0].id);
    let state = useMomentumStore.getState();
    expect(state.recoveryMode).toBe(true);
    expect(state.recoveryTasksCompletedToday).toBe(1);
    expect(state.currentStreak).toBe(5); // Still not restored

    // Complete 2nd task
    store.toggleTaskComplete(tasks[1].id);
    state = useMomentumStore.getState();
    expect(state.recoveryMode).toBe(false); // Recovery successful!
    expect(state.recoveryTasksCompletedToday).toBe(0);
    expect(state.currentStreak).toBe(6); // Restored and extended by 1 day!
  });
});
