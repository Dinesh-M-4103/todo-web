import * as React from 'react';
import { useMomentumStore } from '@/store/useMomentumStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { CATEGORIES } from '@/constants';
import { cn } from '@/utils/cn';
import {
  Flame,
  Snowflake,
  Trophy,
  CalendarDays,
  Sparkles,
  Info,
  ChevronRight,
  TrendingUp,
  Clock
} from 'lucide-react';
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';
import { format, subDays, parseISO, startOfDay, isSameDay } from 'date-fns';

const getTodayDateStr = () => format(new Date(), 'yyyy-MM-dd');

interface SelectedDayInfo {
  date: string;
  count: number;
  categories: string[];
  xpEarned: number;
}

export function StreaksPage() {
  const {
    currentStreak,
    longestStreak,
    productiveDays,
    categoryStreaks,
    freezeTokens,
    freezeHistory,
    heatmapHistory
  } = useMomentumStore();

  const [selectedDay, setSelectedDay] = React.useState<SelectedDayInfo | null>(null);

  const todayStr = getTodayDateStr();

  // 1. Calculate weekly consistency %
  // Count how many of the last 7 days had completions
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    return format(subDays(new Date(), i), 'yyyy-MM-dd');
  });
  
  const activeDaysLast7 = last7Days.filter((date) =>
    heatmapHistory.some((h) => h.date === date && h.count > 0)
  ).length;
  const weeklyConsistencyPercent = Math.round((activeDaysLast7 / 7) * 100);

  // 2. Prepare heatmap properties
  const endDate = new Date();
  const startDate = subDays(endDate, 365);

  const heatmapValues = React.useMemo(() => {
    // Map history to simple objects
    return heatmapHistory.map((day) => ({
      date: day.date,
      count: day.count,
      categories: day.categories,
      xpEarned: day.xpEarned
    }));
  }, [heatmapHistory]);

  const handleDayClick = (value: any) => {
    if (!value) {
      setSelectedDay(null);
      return;
    }
    
    // Find detailed item from heatmap history
    const detail = heatmapHistory.find((h) => h.date === value.date);
    if (detail) {
      setSelectedDay({
        date: detail.date,
        count: detail.count,
        categories: detail.categories,
        xpEarned: detail.xpEarned
      });
    } else {
      setSelectedDay({
        date: value.date,
        count: 0,
        categories: [],
        xpEarned: 0
      });
    }
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8 pb-10 text-left">
      
      {/* Page Header */}
      <div className="flex flex-col">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Consistency Hub</h1>
        <p className="text-sm text-muted-foreground font-semibold">
          LeetCode-inspired streaks, GitHub contribution activity, and token freeze guards.
        </p>
      </div>

      {/* 1. Streaks Grid Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Streak Flame Card */}
        <Card className="glass-panel relative overflow-hidden bg-gradient-to-tr from-card/35 to-orange-500/5 hover:to-orange-500/10">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Flame className="h-28 w-28 text-orange-500" />
          </div>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0 border border-orange-500/20 shadow-sm shadow-orange-500/5">
              <Flame className="h-8 w-8 fill-orange-500/20 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
                Current Streak
              </span>
              <h3 className="text-3xl font-black text-foreground mt-1">
                {currentStreak} <span className="text-sm font-bold text-muted-foreground">days</span>
              </h3>
              <p className="text-xs text-muted-foreground font-medium mt-1">
                Longest streak: <span className="font-bold text-foreground">{longestStreak} days</span>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Consistency Card */}
        <Card className="glass-panel relative overflow-hidden bg-gradient-to-tr from-card/35 to-primary/5 hover:to-primary/10">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <CalendarDays className="h-28 w-28 text-primary" />
          </div>
          <CardContent className="p-6 flex flex-col justify-between h-full gap-3">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20 shadow-sm shadow-primary/5">
                <CalendarDays className="h-8 w-8" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
                  Weekly Consistency
                </span>
                <h3 className="text-3xl font-black text-foreground mt-1">
                  {weeklyConsistencyPercent}%
                </h3>
              </div>
            </div>
            <div className="flex flex-col gap-1 w-full mt-1">
              <Progress value={weeklyConsistencyPercent} className="h-2" />
              <span className="text-[10px] text-muted-foreground font-semibold text-right">
                Active {activeDaysLast7} of past 7 days
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Freeze Vault Status */}
        <Card className="glass-panel relative overflow-hidden bg-gradient-to-tr from-card/35 to-blue-500/5 hover:to-blue-500/10">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Snowflake className="h-28 w-28 text-blue-500" />
          </div>
          <CardContent className="p-6 flex items-center gap-4 h-full">
            <div className="h-14 w-14 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 border border-blue-500/20 shadow-sm shadow-blue-500/5">
              <Snowflake className="h-8 w-8 animate-spin-slow" />
            </div>
            <div className="text-left">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
                Streak Freezes
              </span>
              <h3 className="text-3xl font-black text-foreground mt-1">
                {freezeTokens} <span className="text-sm font-bold text-muted-foreground">tokens</span>
              </h3>
              <p className="text-xs text-muted-foreground font-medium mt-1">
                Earn 1 freeze every 14 productive days.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 2. GitHub-Style 365-Day Activity Heatmap */}
      <Card className="glass-panel w-full">
        <CardHeader className="pb-2 border-b border-border/10">
          <CardTitle className="text-lg font-bold">Activity Heatmap</CardTitle>
          <CardDescription className="text-xs">
            Visual logs of daily contributions completed over the past 365 days.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-4 sm:p-6 overflow-x-auto">
          <div className="min-w-[700px] w-full pr-4 select-none">
            <CalendarHeatmap
              startDate={startDate}
              endDate={endDate}
              values={heatmapValues}
              classForValue={(value) => {
                if (!value || value.count === 0) return 'color-empty';
                if (value.count === 1) return 'color-scale-1';
                if (value.count === 2) return 'color-scale-2';
                if (value.count >= 3 && value.count <= 4) return 'color-scale-3';
                return 'color-scale-4';
              }}
              onClick={handleDayClick}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground font-semibold border-t border-border/20 pt-4 mt-3">
            <span>Click on a square to view detailed stats.</span>
            
            {/* Legend */}
            <div className="flex items-center gap-1">
              <span>Less</span>
              <div className="h-3 w-3 rounded bg-zinc-100 dark:bg-zinc-900 border border-border/30" />
              <div className="h-3 w-3 rounded bg-emerald-100 dark:bg-emerald-950/40" />
              <div className="h-3 w-3 rounded bg-emerald-300 dark:bg-emerald-800/40" />
              <div className="h-3 w-3 rounded bg-emerald-500 dark:bg-emerald-600/70" />
              <div className="h-3 w-3 rounded bg-emerald-700 dark:bg-emerald-400" />
              <span>More</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Heatmap Click Detail Card & Category Streaks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        
        {/* Heatmap Day Detail */}
        <Card className="glass-panel lg:col-span-1 flex flex-col justify-between">
          <CardHeader className="pb-3 border-b border-border/15">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <CalendarDays className="h-4.5 w-4.5 text-primary" />
              Contribution Detail
            </CardTitle>
          </CardHeader>

          <CardContent className="p-5 flex-1 flex flex-col justify-center">
            {selectedDay ? (
              <div className="flex flex-col gap-4 text-left animate-in fade-in duration-200">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">Date</span>
                  <h4 className="text-lg font-black text-foreground mt-0.5">
                    {format(parseISO(selectedDay.date), 'MMMM dd, yyyy')}
                  </h4>
                </div>

                <div className="grid grid-cols-2 gap-3.5 border-t border-b border-border/25 py-3">
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Completed</span>
                    <p className="text-xl font-extrabold text-foreground mt-0.5">
                      {selectedDay.count} {selectedDay.count === 1 ? 'task' : 'tasks'}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">XP Gained</span>
                    <p className="text-xl font-extrabold text-amber-500 mt-0.5">
                      +{selectedDay.xpEarned} XP
                    </p>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">Categories Active</span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {selectedDay.categories.length > 0 ? (
                      selectedDay.categories.map((cat) => (
                        <Badge key={cat} variant="secondary" className="px-2 py-0.5 rounded-lg text-[9px] font-extrabold uppercase">
                          {cat}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground font-semibold italic">
                        No active categories.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-6 opacity-60">
                <Info className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-xs text-muted-foreground font-semibold max-w-[200px]">
                  Click any block in the heatmap above to view historical details.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Category Streaks Grid */}
        <Card className="glass-panel lg:col-span-2">
          <CardHeader className="pb-3 border-b border-border/15">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-4.5 w-4.5 text-primary" />
              Category Streaks
            </CardTitle>
          </CardHeader>
          
          <CardContent className="p-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {CATEGORIES.map((cat) => {
                const streak = categoryStreaks[cat] || 0;
                return (
                  <div
                    key={cat}
                    className={cn(
                      "rounded-xl border border-border/40 p-3 flex flex-col justify-between bg-card/45 transition-all duration-300",
                      streak > 0 ? "border-orange-500/20 bg-orange-500/[0.02]" : ""
                    )}
                  >
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">{cat}</span>
                    <div className="flex items-center gap-1.5 mt-3.5">
                      <Flame
                        className={cn(
                          "h-5 w-5 shrink-0",
                          streak > 0 ? "text-orange-500 fill-orange-500/10 animate-pulse" : "text-muted-foreground opacity-30"
                        )}
                      />
                      <span className="text-lg font-black text-foreground">
                        {streak} <span className="text-[10px] font-bold text-muted-foreground">days</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 4. Freeze Token History Timeline */}
      <Card className="glass-panel">
        <CardHeader className="pb-2 border-b border-border/10 flex flex-row items-center justify-between">
          <div className="flex flex-col">
            <CardTitle className="text-lg font-bold">Freeze Token Vault</CardTitle>
            <CardDescription className="text-xs">
              Vault logs of automatic freeze token consumption history.
            </CardDescription>
          </div>
          <Badge variant="info" className="px-2 py-0.5 rounded-lg flex items-center gap-1 text-[10px] uppercase font-bold shrink-0">
            <Snowflake className="h-3.5 w-3.5 animate-spin-slow shrink-0" />
            {freezeTokens} Available
          </Badge>
        </CardHeader>

        <CardContent className="p-5 sm:p-6">
          {freezeHistory.length > 0 ? (
            <div className="relative border-l border-border/50 ml-3 pl-6 flex flex-col gap-5">
              {freezeHistory.slice().reverse().map((log, index) => (
                <div key={index} className="relative group text-left">
                  {/* Timeline Dot */}
                  <span className="absolute -left-[31px] top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-white shadow ring-4 ring-background">
                    <Snowflake className="h-2 w-2" />
                  </span>

                  <span className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {log.date}
                  </span>
                  <p className="text-xs text-foreground font-semibold mt-1">
                    {log.reason}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 opacity-60 flex flex-col items-center justify-center gap-2">
              <Snowflake className="h-10 w-10 text-muted-foreground opacity-30" />
              <p className="text-xs text-muted-foreground font-semibold">
                No freeze history logs found in vault.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
