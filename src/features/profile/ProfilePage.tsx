import * as React from 'react';
import { useMomentumStore } from '@/store/useMomentumStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Progress } from '@/components/ui/Progress';
import {
  CheckCircle2,
  ListTodo,
  Flame,
  CalendarDays,
  Trophy,
  Sword,
  Sunrise,
  Moon,
  Sparkles,
  Crown,
  Download,
  Upload,
  RefreshCcw,
  Edit2,
  Check,
  User,
  Snowflake
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/utils/cn';

export function ProfilePage() {
  const {
    profile,
    level,
    xp,
    currentStreak,
    longestStreak,
    productiveDays,
    freezeTokens,
    achievements,
    getMomentumScore,
    updateProfile,
    resetData,
    exportData,
    importData,
    settings,
    updateSettings
  } = useMomentumStore();

  const momentum = getMomentumScore();
  const xpNeeded = level * level * 100;
  const progressPercent = Math.min(100, Math.round((xp / xpNeeded) * 100));

  // Edit Name State
  const [isEditingName, setIsEditingName] = React.useState(false);
  const [editedName, setEditedName] = React.useState(profile.name);

  // Reset Dialog State
  const [isResetOpen, setIsResetOpen] = React.useState(false);

  // Import State
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editedName.trim()) return;
    updateProfile({ name: editedName.trim() });
    setIsEditingName(false);
  };

  const handleExport = () => {
    const dataStr = exportData();
    if (!dataStr) return;
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `momentum_backup_${format(new Date(), 'yyyyMMdd')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        importData(text);
      }
    };
    reader.readAsText(file);
    // Reset input value so it triggers change event if same file is chosen again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const triggerImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleResetConfirm = () => {
    resetData();
    setIsResetOpen(false);
    setEditedName('New User');
  };

  // Map icon strings to Lucide components
  const renderAchievementIcon = (iconName: string, isUnlocked: boolean) => {
    const IconComponent = {
      CheckCircle2: CheckCircle2,
      ListTodo: ListTodo,
      Flame: Flame,
      CalendarDays: CalendarDays,
      Trophy: Trophy,
      Sword: Sword,
      Sunrise: Sunrise,
      Moon: Moon,
      Sparkles: Sparkles,
      Crown: Crown
    }[iconName];

    if (!IconComponent) return <Trophy className="h-6 w-6" />;

    return (
      <IconComponent
        className={cn(
          "h-6 w-6 transition-all duration-300",
          isUnlocked
            ? "text-purple-600 dark:text-purple-400 fill-purple-600/10 scale-105"
            : "text-muted-foreground opacity-45"
        )}
      />
    );
  };

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="flex flex-col gap-6 md:gap-8 pb-10 text-left">
      
      {/* Page Header */}
      <div className="flex flex-col">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">User Profile</h1>
        <p className="text-sm text-muted-foreground font-semibold">
          Manage your account credentials, view earned trophies, and configure settings backups.
        </p>
      </div>

      {/* 1. Header Profile Banner */}
      <Card className="glass-panel">
        <CardContent className="p-6 flex flex-col md:flex-row items-center gap-6">
          {/* Avatar Area */}
          <div className="relative group shrink-0">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="h-24 w-24 rounded-2xl object-cover ring-4 ring-primary/20 shadow-lg"
              />
            ) : (
              <div className="h-24 w-24 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-extrabold text-3xl ring-4 ring-primary/10">
                {profile.name[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 h-7 w-7 rounded-lg bg-amber-500 text-white flex items-center justify-center border-2 border-card shadow">
              <Crown className="h-4 w-4" />
            </div>
          </div>

          {/* Name & Progress */}
          <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left w-full min-w-0">
            {isEditingName ? (
              <form onSubmit={handleSaveName} className="flex gap-2 items-center w-full max-w-sm">
                <input
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="bg-secondary/45 border border-border/40 rounded-xl px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent font-bold"
                  autoFocus
                />
                <Button type="submit" size="sm" className="h-8 w-8 p-0 rounded-lg shadow-sm">
                  <Check className="h-4 w-4" />
                </Button>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-foreground">{profile.name}</h2>
                <Button variant="ghost" size="icon" onClick={() => setIsEditingName(true)} className="h-7 w-7 rounded-md">
                  <Edit2 className="h-3 w-3 text-muted-foreground" />
                </Button>
              </div>
            )}

            <div className="flex items-center gap-1.5 mt-2">
              <Badge variant="secondary" className="px-2 py-0.5 rounded-lg text-[10px] font-extrabold uppercase bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                Level {level}
              </Badge>
              <span className="text-xs text-muted-foreground font-semibold">
                {xp} XP / {xpNeeded} XP for Level {level + 1}
              </span>
            </div>

            {/* Level Progress */}
            <div className="w-full mt-4 flex flex-col gap-1">
              <Progress value={progressPercent} className="h-2" />
              <div className="flex justify-between text-[10px] text-muted-foreground font-bold uppercase">
                <span>{progressPercent}% Complete</span>
                <span>{xpNeeded - xp} XP needed</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-border/40 bg-card p-4 sm:p-5 text-left shadow-sm flex items-center justify-between gap-3 bg-gradient-to-tr from-card to-orange-500/[0.01]">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Longest Streak</span>
            <span className="text-2xl font-black text-foreground mt-1.5">{longestStreak}d</span>
          </div>
          <Flame className="h-8 w-8 text-orange-500 opacity-20 shrink-0" />
        </div>

        <div className="rounded-2xl border border-border/40 bg-card p-4 sm:p-5 text-left shadow-sm flex items-center justify-between gap-3 bg-gradient-to-tr from-card to-emerald-500/[0.01]">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Productive Days</span>
            <span className="text-2xl font-black text-foreground mt-1.5">{productiveDays}d</span>
          </div>
          <Trophy className="h-8 w-8 text-emerald-500 opacity-20 shrink-0" />
        </div>

        <div className="rounded-2xl border border-border/40 bg-card p-4 sm:p-5 text-left shadow-sm flex items-center justify-between gap-3 bg-gradient-to-tr from-card to-primary/[0.01]">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Momentum Score</span>
            <span className="text-2xl font-black text-foreground mt-1.5">{momentum.score}/100</span>
          </div>
          <Sparkles className="h-8 w-8 text-primary opacity-20 shrink-0" />
        </div>

        <div className="rounded-2xl border border-border/40 bg-card p-4 sm:p-5 text-left shadow-sm flex items-center justify-between gap-3 bg-gradient-to-tr from-card to-blue-500/[0.01]">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Freeze Tokens</span>
            <span className="text-2xl font-black text-foreground mt-1.5">{freezeTokens} available</span>
          </div>
          <Snowflake className="h-8 w-8 text-blue-500 opacity-20 shrink-0" />
        </div>
      </div>

      {/* 3. Achievements Showcase */}
      <Card className="glass-panel">
        <CardHeader className="pb-2 border-b border-border/10 flex flex-row items-center justify-between">
          <div className="flex flex-col">
            <CardTitle className="text-lg font-bold">Achievements Vault</CardTitle>
            <CardDescription className="text-xs">
              Complete quests, build streaks, and unlock consistent habits.
            </CardDescription>
          </div>
          <Badge variant="secondary" className="px-2 py-0.5 rounded-lg text-[10px] font-extrabold uppercase bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 shrink-0">
            {unlockedCount}/{achievements.length} Unlocked
          </Badge>
        </CardHeader>
        
        <CardContent className="p-5 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={cn(
                  "flex items-start gap-4 p-4 rounded-2xl border transition-all duration-300",
                  ach.unlocked
                    ? "bg-purple-500/[0.02] border-purple-500/20"
                    : "bg-card/45 border-border/30 opacity-60"
                )}
              >
                <div
                  className={cn(
                    "h-12 w-12 rounded-xl flex items-center justify-center shrink-0 border shadow-inner",
                    ach.unlocked
                      ? "bg-purple-500/10 border-purple-500/25"
                      : "bg-secondary border-border/30"
                  )}
                >
                  {renderAchievementIcon(ach.icon, ach.unlocked)}
                </div>

                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-sm text-foreground truncate">{ach.title}</span>
                    {ach.unlocked && (
                      <Badge variant="secondary" className="px-1 py-0 text-[8px] rounded font-bold uppercase bg-purple-500/15 text-purple-600 dark:text-purple-400">
                        Unlocked
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed font-semibold">
                    {ach.description}
                  </p>
                  {ach.unlocked && ach.unlockedAt && (
                    <span className="text-[9px] text-purple-600 dark:text-purple-400 font-bold uppercase mt-2.5">
                      Earned {ach.unlockedAt}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 4. Settings Card */}
      <Card className="glass-panel">
        <CardHeader className="pb-2 border-b border-border/10">
          <CardTitle className="text-lg font-bold">System Settings</CardTitle>
          <CardDescription className="text-xs">
            Export backups, restore data caches, or wipe workspace persistence.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-6 flex flex-col gap-6">
          
          {/* Theme Switcher Toggle */}
          <div className="flex items-center justify-between border-b border-border/10 pb-4">
            <div className="flex flex-col text-left">
              <span className="text-sm font-bold text-foreground">Theme Mode</span>
              <span className="text-xs text-muted-foreground font-semibold">Switch dashboard color templates.</span>
            </div>
            
            <div className="flex items-center gap-1 bg-secondary rounded-xl p-1 border border-border/30 select-none">
              <Button
                variant={settings.theme === 'light' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => updateSettings({ theme: 'light' })}
                className="h-8 rounded-lg text-xs font-bold px-3 shadow-none active:scale-100"
              >
                Light
              </Button>
              <Button
                variant={settings.theme === 'dark' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => updateSettings({ theme: 'dark' })}
                className="h-8 rounded-lg text-xs font-bold px-3 shadow-none active:scale-100"
              >
                Dark
              </Button>
            </div>
          </div>

          {/* Backup Import Export */}
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border/10 pb-4 gap-4">
            <div className="flex flex-col text-left">
              <span className="text-sm font-bold text-foreground">Export / Import Backup</span>
              <span className="text-xs text-muted-foreground font-semibold">Generate backups to restore statistics across machines.</span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {/* Hidden file input */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImport}
                accept=".json"
                className="hidden"
              />
              <Button variant="outline" size="sm" onClick={triggerImportClick} className="flex items-center gap-1 text-xs font-bold h-9 rounded-xl">
                <Upload className="h-3.5 w-3.5" />
                <span>Import Backup</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleExport} className="flex items-center gap-1 text-xs font-bold h-9 rounded-xl">
                <Download className="h-3.5 w-3.5" />
                <span>Export Backup</span>
              </Button>
            </div>
          </div>

          {/* Wipe Local Cache */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col text-left">
              <span className="text-sm font-bold text-rose-500">Wipe Data Cache</span>
              <span className="text-xs text-muted-foreground font-semibold">Permanently delete all statistics, tasks, and streaks.</span>
            </div>

            <Button variant="destructive" size="sm" onClick={() => setIsResetOpen(true)} className="flex items-center gap-1 font-bold h-9 rounded-xl shadow-none">
              <RefreshCcw className="h-3.5 w-3.5" />
              <span>Reset Data</span>
            </Button>
          </div>

        </CardContent>
      </Card>

      {/* --- RESET DATA CONFIRMATION MODAL --- */}
      <Dialog isOpen={isResetOpen} onClose={() => setIsResetOpen(false)} title="Reset Data Cache">
        <div className="flex flex-col gap-4 text-left font-sans animate-in fade-in duration-200">
          <p className="text-sm text-foreground leading-relaxed">
            Are you absolutely sure you want to delete all local history data? This action is irreversible. All completed tasks, streaks, freeze logs, and levels will be reset to defaults.
          </p>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" onClick={() => setIsResetOpen(false)} className="flex-1 rounded-xl h-10 font-bold">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleResetConfirm} className="flex-1 rounded-xl h-10 font-bold shadow-none">
              Confirm Reset
            </Button>
          </div>
        </div>
      </Dialog>

    </div>
  );
}
