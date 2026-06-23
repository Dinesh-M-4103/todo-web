import * as React from 'react';
import { useMomentumStore } from '@/store/useMomentumStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/utils/cn';
import {
  Flame,
  Trophy,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  Lightbulb,
  CheckSquare,
  ListTodo
} from 'lucide-react';
import { format, isBefore, parseISO, startOfDay } from 'date-fns';

const getTodayDateStr = () => format(new Date(), 'yyyy-MM-dd');

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    tasks,
    currentStreak,
    productiveDays,
    recoveryMode,
    recoveryTasksCompletedToday,
    dailyChallenge,
    profile,
    toggleTaskComplete,
    toggleSubtaskComplete,
    getMomentumScore,
    heatmapHistory
  } = useMomentumStore();

  const todayStr = getTodayDateStr();

  // 1. Time of day greeting
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours >= 5 && hours < 12) return 'Good morning';
    if (hours >= 12 && hours < 17) return 'Good afternoon';
    if (hours >= 17 && hours < 22) return 'Good evening';
    return 'Hello, night owl';
  };

  // 2. Momentum score calculation
  const momentum = getMomentumScore();

  // 3. Filter tasks due today or overdue
  const todayTasks = tasks.filter((task) => {
    if (task.completed) {
      return task.completionDate === todayStr;
    }
    // Check if due date is today or in the past (overdue)
    return task.dueDate <= todayStr;
  });

  const todayCompletedCount = todayTasks.filter((t) => t.completed).length;
  const todayTotalCount = todayTasks.length;
  const todayProgress = todayTotalCount > 0 ? (todayCompletedCount / todayTotalCount) * 100 : 0;

  // 4. Quick Statistics calculations
  const completedToday = tasks.filter((t) => t.completed && t.completionDate === todayStr).length;
  
  // Tasks completed this week (last 7 days)
  const oneWeekAgo = format(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd');
  const completedThisWeek = tasks.filter(
    (t) => t.completed && t.completionDate && t.completionDate >= oneWeekAgo
  ).length;

  // XP earned today
  const xpEarnedToday = heatmapHistory.find((h) => h.date === todayStr)?.xpEarned || 0;

  return (
    <div className="flex flex-col gap-6 md:gap-8 pb-10">
      
      {/* 1. Welcoming Section */}
      <div className="flex flex-col lg:flex-row gap-6 items-stretch justify-between">
        
        {/* Left Welcome Box */}
        <div className="flex-1 rounded-3xl bg-gradient-to-tr from-card/40 to-primary/5 dark:from-card/60 dark:to-primary/10 border border-border/40 p-6 sm:p-8 flex flex-col justify-between shadow-sm">
          <div>
            <span className="text-xs uppercase tracking-widest text-primary font-bold">
              Welcome back
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 mb-2 text-foreground text-left">
              {getGreeting()}, {profile.name}!
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground text-left max-w-md">
              "Build consistency, not just complete tasks." Keep moving forward to preserve your momentum.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 mt-8">
            {/* Streak Status */}
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-card border border-border/40 shadow-sm">
              <div className="h-10 w-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
                <Flame className="h-6 w-6 animate-pulse fill-orange-500/25" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-2xl font-black text-foreground">{currentStreak}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Day Streak
                </span>
              </div>
            </div>

            {/* Productive Days */}
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-card border border-border/40 shadow-sm">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <Trophy className="h-6 w-6 fill-emerald-500/25" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-2xl font-black text-foreground">{productiveDays}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Productive Days
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Momentum Score Card */}
        <div className="w-full lg:w-80 rounded-3xl bg-card/40 backdrop-blur-md border border-border/40 p-6 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-border/20">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-primary" />
              Momentum Score
            </h3>
            <Badge variant={momentum.trend === 'up' ? 'low' : momentum.trend === 'down' ? 'destructive' : 'secondary'} className="px-2 py-0.5 rounded-full flex items-center gap-0.5">
              {momentum.trend === 'up' && <TrendingUp className="h-3 w-3 shrink-0" />}
              {momentum.trend === 'down' && <TrendingDown className="h-3 w-3 shrink-0" />}
              {momentum.trend === 'stable' && <Minus className="h-3 w-3 shrink-0" />}
              <span className="capitalize text-[10px] font-extrabold">{momentum.trend}</span>
            </Badge>
          </div>

          <div className="flex items-center justify-center py-6">
            <div className="relative flex items-center justify-center h-28 w-28">
              {/* Radial Score Meter */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="56"
                  cy="56"
                  r="48"
                  className="stroke-secondary"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="56"
                  cy="56"
                  r="48"
                  className="stroke-primary transition-all duration-550 ease-in-out"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={301.6}
                  strokeDashoffset={301.6 - (301.6 * momentum.score) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-black text-foreground">{momentum.score}</span>
                <span className="text-[9px] font-bold text-muted-foreground uppercase">Out of 100</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-left bg-secondary/50 rounded-2xl p-3 border border-border/20">
            <span className="text-xs font-bold text-foreground flex items-center gap-1">
              <Lightbulb className="h-3.5 w-3.5 text-yellow-500 shrink-0" />
              How to improve:
            </span>
            <p className="text-[11px] leading-relaxed text-muted-foreground font-medium">
              {momentum.suggestions[0]}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Unique Feature: Streak Recovery Mode Banner */}
      {recoveryMode && (
        <div className="w-full rounded-2xl bg-rose-500/10 border border-rose-500/25 dark:bg-rose-950/20 dark:border-rose-900/40 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 justify-between animate-pulse">
          <div className="flex items-center gap-3 text-left">
            <div className="h-10 w-10 rounded-xl bg-rose-500/20 text-rose-500 flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5.5 w-5.5" />
            </div>
            <div>
              <h3 className="font-extrabold text-rose-500 text-sm sm:text-base">
                Streak Recovery Active
              </h3>
              <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold mt-0.5">
                You missed yesterday! Complete 2 tasks today to recover your streak.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex-1 sm:flex-none text-right">
              <span className="text-xs font-extrabold text-rose-500">
                {recoveryTasksCompletedToday} / 2 Completed
              </span>
              <div className="w-full sm:w-36 bg-rose-500/20 h-2 rounded-full overflow-hidden mt-1 shadow-inner">
                <div
                  className="bg-rose-500 h-full rounded-full transition-all duration-350"
                  style={{ width: `${(recoveryTasksCompletedToday / 2) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Today's Tasks & Daily Challenge Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Today's Tasks Checklist */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-col text-left">
              <h2 className="text-xl font-bold tracking-tight text-foreground">Today's Tasks</h2>
              <p className="text-xs text-muted-foreground font-semibold">
                Priority items due today.
              </p>
            </div>
            {todayTotalCount > 0 && (
              <Badge variant="info" className="px-2 py-0.5 rounded-lg text-[10px] font-extrabold">
                {todayCompletedCount}/{todayTotalCount} Done
              </Badge>
            )}
          </div>

          <Card className="glass-panel">
            <CardContent className="p-4 sm:p-6 flex flex-col gap-4">
              {todayTotalCount > 0 && (
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs font-bold text-muted-foreground">
                    <span>Daily Progress</span>
                    <span>{Math.round(todayProgress)}%</span>
                  </div>
                  <Progress value={todayProgress} className="h-2" />
                </div>
              )}

              <div className="flex flex-col gap-2">
                {todayTasks.length > 0 ? (
                  todayTasks.map((task) => (
                    <div
                      key={task.id}
                      className={cn(
                        "flex items-center justify-between p-3.5 rounded-xl border border-border/40 hover:border-border transition-all duration-300",
                        task.completed
                          ? "bg-secondary/40 border-transparent opacity-75"
                          : "bg-card hover:bg-secondary/20"
                      )}
                    >
                      <div className="flex items-center gap-3 text-left overflow-hidden mr-2">
                        <button
                          onClick={() => toggleTaskComplete(task.id)}
                          className={cn(
                            "h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-all active:scale-90",
                            task.completed
                              ? "bg-primary border-primary text-white"
                              : "border-input bg-transparent hover:border-primary/50"
                          )}
                          aria-label={task.completed ? "Mark task incomplete" : "Mark task complete"}
                        >
                          {task.completed && <CheckCircle2 className="h-3.5 w-3.5 fill-white text-primary" />}
                        </button>
                        
                        <div className="flex flex-col min-w-0">
                          <span
                            className={cn(
                              "text-sm font-bold truncate text-foreground",
                              task.completed && "line-through text-muted-foreground"
                            )}
                          >
                            {task.title}
                          </span>
                          
                          <div className="flex items-center gap-1.5 mt-1">
                            <Badge variant="secondary" className="px-1.5 py-0 rounded text-[9px] font-extrabold uppercase">
                              {task.category}
                            </Badge>
                            <span className="text-[10px] font-semibold text-muted-foreground">
                              {task.estimatedMinutes} mins
                            </span>
                            {task.subtasks.length > 0 && (
                              <span className="text-[10px] font-semibold text-primary/80 flex items-center gap-0.5">
                                <ListTodo className="h-3 w-3 shrink-0" />
                                {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <Badge
                        variant={task.priority === 'High' ? 'high' : task.priority === 'Medium' ? 'medium' : 'low'}
                        className="px-2 py-0.5 rounded-lg text-[9px] uppercase font-bold shrink-0"
                      >
                        {task.priority}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <EmptyState
                    icon={CheckSquare}
                    title="All clean for today!"
                    description="No tasks are scheduled for today. Take a break, or add a task to build consistency."
                    actionLabel="Go to Tasks"
                    onAction={() => navigate('/tasks')}
                  />
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Daily Challenge Card */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col text-left">
            <h2 className="text-xl font-bold tracking-tight text-foreground">Daily Challenge</h2>
            <p className="text-xs text-muted-foreground font-semibold">
              Refreshes automatically every day.
            </p>
          </div>

          <Card className="relative overflow-hidden border-2 border-primary/20 bg-gradient-to-b from-card to-primary/5 hover:border-primary/45 shadow-sm">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Sparkles className="h-24 w-24 text-primary" />
            </div>

            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                <Badge variant="default" className="bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-lg text-[9px] uppercase font-extrabold tracking-wider">
                  Daily Quest
                </Badge>
                <span className="text-xs font-bold text-amber-500 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 fill-amber-500/25" />
                  +20 XP
                </span>
              </div>
              
              <CardTitle className="text-lg font-black mt-3 text-left">
                {dailyChallenge ? dailyChallenge.title : 'Loading challenge...'}
              </CardTitle>
              
              <CardDescription className="text-xs mt-1 text-left">
                Earn bonus XP by completing this challenge before the day ends.
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-0 flex flex-col gap-4">
              {dailyChallenge && (
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-xs font-bold text-foreground">
                    <span>Progress</span>
                    <span>
                      {dailyChallenge.progress} / {dailyChallenge.target}
                    </span>
                  </div>
                  <Progress
                    value={(dailyChallenge.progress / dailyChallenge.target) * 100}
                    className="h-2.5"
                    indicatorClassName={dailyChallenge.completed ? "bg-emerald-500" : "bg-primary"}
                  />
                  {dailyChallenge.completed ? (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-500 font-extrabold mt-1 justify-center bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20">
                      <CheckCircle2 className="h-4 w-4 fill-emerald-500/20 text-emerald-500 shrink-0" />
                      Quest Completed! (+20 XP Claimed)
                    </div>
                  ) : (
                    <span className="text-[10px] text-muted-foreground font-semibold text-center mt-1">
                      Complete tasks to level up your progress bar.
                    </span>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 4. Quick Statistics Section */}
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-bold tracking-tight text-foreground text-left">Quick Statistics</h2>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Completed Today */}
          <div className="rounded-2xl border border-border/40 bg-card p-4 sm:p-5 text-left shadow-sm flex flex-col justify-between">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Completed Today
            </span>
            <div className="flex items-baseline gap-1 mt-3">
              <span className="text-3xl font-black text-foreground">{completedToday}</span>
              <span className="text-xs text-muted-foreground font-bold">tasks</span>
            </div>
          </div>

          {/* Completed This Week */}
          <div className="rounded-2xl border border-border/40 bg-card p-4 sm:p-5 text-left shadow-sm flex flex-col justify-between">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Completed This Week
            </span>
            <div className="flex items-baseline gap-1 mt-3">
              <span className="text-3xl font-black text-foreground">{completedThisWeek}</span>
              <span className="text-xs text-muted-foreground font-bold">tasks</span>
            </div>
          </div>

          {/* XP Earned Today */}
          <div className="rounded-2xl border border-border/40 bg-card p-4 sm:p-5 text-left shadow-sm flex flex-col justify-between">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              XP Earned Today
            </span>
            <div className="flex items-baseline gap-1 mt-3">
              <span className="text-3xl font-black text-foreground">+{xpEarnedToday}</span>
              <span className="text-xs text-muted-foreground font-bold">XP</span>
            </div>
          </div>

          {/* Calendar Check-ins */}
          <div className="rounded-2xl border border-border/40 bg-card p-4 sm:p-5 text-left shadow-sm flex flex-col justify-between">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Calendar Check-ins
            </span>
            <div className="flex items-baseline gap-1 mt-3">
              <span className="text-3xl font-black text-foreground">{productiveDays}</span>
              <span className="text-xs text-muted-foreground font-bold">days</span>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
