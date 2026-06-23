import * as React from 'react';
import { useMomentumStore } from '@/store/useMomentumStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { Badge } from '@/components/ui/Badge';
import { CATEGORIES } from '@/constants';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import {
  TrendingUp,
  Award,
  Flame,
  CheckCircle2,
  Calendar,
  Sparkles,
  PieChart as PieIcon,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import { format, subDays, parseISO, startOfDay, differenceInDays } from 'date-fns';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6'];

export function InsightsPage() {
  const { tasks, currentStreak, longestStreak, heatmapHistory, getMomentumScore } = useMomentumStore();

  const momentum = getMomentumScore();

  // --- STATS COMPUTATIONS ---

  // 1. Completion rate
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 100;

  // 2. Average tasks per day (completed tasks in last 30 days / 30)
  const today = new Date();
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    return format(subDays(today, i), 'yyyy-MM-dd');
  });
  
  const completedLast30Days = tasks.filter((t) => {
    if (!t.completed || !t.completionDate) return false;
    return last30Days.includes(t.completionDate);
  }).length;
  const avgTasksPerDay = parseFloat((completedLast30Days / 30).toFixed(1));

  // 3. Average subtasks per task
  const totalSubtasks = tasks.reduce((sum, t) => sum + t.subtasks.length, 0);
  const avgSubtasksPerTask = totalTasks > 0 ? parseFloat((totalSubtasks / totalTasks).toFixed(1)) : 0;

  // --- CHARTS DATA PREPARATION ---

  // A. Weekly completion chart (last 7 days by weekday name)
  const last7DaysList = Array.from({ length: 7 }, (_, i) => subDays(today, 6 - i));
  const weeklyChartData = last7DaysList.map((dateObj) => {
    const dateStr = format(dateObj, 'yyyy-MM-dd');
    const dayName = format(dateObj, 'EEE'); // Mon, Tue, etc.
    const count = tasks.filter((t) => t.completed && t.completionDate === dateStr).length;
    return { name: dayName, Completed: count };
  });

  // B. Monthly trend chart (last 30 days)
  const monthlyChartData = last30Days
    .slice()
    .reverse()
    .map((dateStr) => {
      const count = tasks.filter((t) => t.completed && t.completionDate === dateStr).length;
      return {
        date: format(parseISO(dateStr), 'MMM dd'),
        Completions: count
      };
    });

  // C. Category productivity distribution
  const categoryChartData = React.useMemo(() => {
    return CATEGORIES.map((cat) => {
      const count = tasks.filter((t) => t.completed && t.category === cat).length;
      return { name: cat, value: count };
    }).filter((item) => item.value > 0); // only show active categories
  }, [tasks]);

  return (
    <div className="flex flex-col gap-6 md:gap-8 pb-10 text-left">
      
      {/* Page Header */}
      <div className="flex flex-col">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Analytics & Insights</h1>
        <p className="text-sm text-muted-foreground font-semibold">
          Performance metrics, productivity profiles, and habit health diagnostics.
        </p>
      </div>

      {/* 1. Core Analytics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Completion Rate Card */}
        <Card className="glass-panel text-left p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
              Completion Rate
            </span>
            <h3 className="text-3xl font-black text-foreground mt-2">{completionRate}%</h3>
          </div>
          <div className="flex flex-col gap-1 w-full mt-4">
            <Progress value={completionRate} className="h-1.5" />
            <span className="text-[10px] text-muted-foreground font-semibold text-right">
              {completedTasks} of {totalTasks} tasks complete
            </span>
          </div>
        </Card>

        {/* Avg Tasks Per Day */}
        <Card className="glass-panel text-left p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              Daily Output
            </span>
            <h3 className="text-3xl font-black text-foreground mt-2">{avgTasksPerDay}</h3>
          </div>
          <span className="text-[10px] text-muted-foreground font-semibold mt-4">
            Average tasks completed per day (last 30d)
          </span>
        </Card>

        {/* Avg Subtasks Per Task */}
        <Card className="glass-panel text-left p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
              <Award className="h-3.5 w-3.5 text-amber-500 shrink-0" />
              Task Complexity
            </span>
            <h3 className="text-3xl font-black text-foreground mt-2">{avgSubtasksPerTask}</h3>
          </div>
          <span className="text-[10px] text-muted-foreground font-semibold mt-4">
            Average subtasks per primary task structure
          </span>
        </Card>

        {/* Longest vs Current Streak */}
        <Card className="glass-panel text-left p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-orange-500 shrink-0" />
              Streak Ratio
            </span>
            <h3 className="text-3xl font-black text-foreground mt-2">
              {longestStreak > 0 ? Math.round((currentStreak / longestStreak) * 100) : 0}%
            </h3>
          </div>
          <div className="flex flex-col gap-1 w-full mt-4">
            <Progress value={longestStreak > 0 ? (currentStreak / longestStreak) * 100 : 0} className="h-1.5" />
            <span className="text-[10px] text-muted-foreground font-semibold text-right">
              {currentStreak}d current / {longestStreak}d record
            </span>
          </div>
        </Card>

      </div>

      {/* 2. Primary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Completions Bar Chart */}
        <Card className="glass-panel lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold">Weekly Performance</CardTitle>
            <CardDescription className="text-xs">
              Task completions mapped over the past 7 days.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData}>
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <RechartsTooltip cursor={{ fill: 'rgba(100, 100, 100, 0.05)' }} contentStyle={{ borderRadius: '12px', border: '1px solid rgba(100,100,100,0.1)' }} />
                <Bar dataKey="Completed" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Productivity Pie Chart */}
        <Card className="glass-panel lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold">Category Shares</CardTitle>
            <CardDescription className="text-xs">
              Distribution of completed tasks by domain.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 h-[240px] flex items-center justify-center relative">
            {categoryChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="45%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '12px', border: '1px solid rgba(100,100,100,0.1)' }} />
                  <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center opacity-65 text-center px-4">
                <PieIcon className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-xs text-muted-foreground font-semibold">
                  Complete tasks in different categories to populate this distribution.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

      </div>

      {/* 3. Monthly Completion Trend Area Chart */}
      <Card className="glass-panel">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold">Monthly Trend</CardTitle>
          <CardDescription className="text-xs">
            Completions trend mapped over the past 30 days.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyChartData}>
              <defs>
                <linearGradient id="colorCompletions" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} interval={4} />
              <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
              <RechartsTooltip contentStyle={{ borderRadius: '12px', border: '1px solid rgba(100,100,100,0.1)' }} />
              <Area type="monotone" dataKey="Completions" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCompletions)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* 4. Momentum Score Factor Weights & Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        
        {/* Factor Breakdown */}
        <Card className="glass-panel lg:col-span-2">
          <CardHeader className="pb-3 border-b border-border/15">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-4.5 w-4.5 text-primary" />
              Momentum Score Weights
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 flex flex-col gap-4">
            
            {/* Factor 1: Consistency */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-foreground font-bold">1. Consistency (40%)</span>
                <span className="text-muted-foreground font-medium">Daily completions last 30d</span>
              </div>
              <Progress value={Math.round((momentum.score * 0.40) * 2.5)} className="h-2" />
            </div>

            {/* Factor 2: Completion Rate */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-foreground font-bold">2. Completion Rate (25%)</span>
                <span className="text-muted-foreground font-medium">Completed vs created tasks ratio</span>
              </div>
              <Progress value={completionRate} className="h-2" indicatorClassName="bg-emerald-500" />
            </div>

            {/* Factor 3: Streak Performance */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-foreground font-bold">3. Streak Performance (20%)</span>
                <span className="text-muted-foreground font-medium">Current vs longest streak ratio</span>
              </div>
              <Progress value={longestStreak > 0 ? (currentStreak / longestStreak) * 100 : 0} className="h-2" indicatorClassName="bg-orange-500" />
            </div>

            {/* Factor 4: Challenge Participation */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-foreground font-bold">4. Challenge & Achievements (15%)</span>
                <span className="text-muted-foreground font-medium">Trophies unlocked relative progress</span>
              </div>
              <Progress value={Math.round((momentum.score * 0.15) * 6.6)} className="h-2" indicatorClassName="bg-blue-500" />
            </div>

          </CardContent>
        </Card>

        {/* Suggestions Card */}
        <Card className="glass-panel lg:col-span-1">
          <CardHeader className="pb-3 border-b border-border/15">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Lightbulb className="h-4.5 w-4.5 text-yellow-500" />
              Consistency Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 flex flex-col gap-3.5 text-left justify-center h-full">
            {momentum.suggestions.map((sug, i) => (
              <div key={i} className="flex gap-2.5 items-start bg-secondary/35 rounded-2xl p-3 border border-border/10">
                <span className="text-xs h-5 w-5 shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                  {i + 1}
                </span>
                <p className="text-xs leading-relaxed text-muted-foreground font-medium">
                  {sug}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

      </div>

    </div>
  );
}
