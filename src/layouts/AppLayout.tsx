import * as React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useMomentumStore } from '@/store/useMomentumStore';
import { ToastContainer } from '@/components/ui/ToastContainer';
import {
  LayoutDashboard,
  CheckSquare,
  Flame,
  TrendingUp,
  User,
  Sun,
  Moon,
  Sparkles,
  Crown
} from 'lucide-react';
import { cn } from '@/utils/cn';

export function AppLayout() {
  const location = useLocation();
  const theme = useMomentumStore((state) => state.settings.theme);
  const updateSettings = useMomentumStore((state) => state.updateSettings);
  const profile = useMomentumStore((state) => state.profile);
  const level = useMomentumStore((state) => state.level);
  const xp = useMomentumStore((state) => state.xp);
  const checkStreakDaily = useMomentumStore((state) => state.checkStreakDaily);
  
  // Calculate level progress
  const xpNeeded = level * level * 100;
  const progressPercent = Math.min(100, Math.round((xp / xpNeeded) * 100));

  // Run daily streak validation check when the app mounts
  React.useEffect(() => {
    checkStreakDaily();
  }, [checkStreakDaily]);

  // Apply theme class to HTML root
  React.useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' });
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Streaks', path: '/streaks', icon: Flame },
    { name: 'Insights', path: '/insights', icon: TrendingUp },
    { name: 'Profile', path: '/profile', icon: User }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row transition-colors duration-300">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-card/40 backdrop-blur-md border-r border-border/40 p-6 shrink-0 h-screen sticky top-0 justify-between">
        <div className="flex flex-col gap-8">
          {/* Logo */}
          <div className="flex items-center gap-2 px-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary to-violet-400 flex items-center justify-center shadow-lg shadow-primary/25">
              <Flame className="h-5 w-5 text-white animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
                Momentum
              </span>
              <span className="text-[9px] font-semibold text-muted-foreground uppercase tracking-widest mt-[-2px]">
                Consistency Platform
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5" aria-label="Main Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/15"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )
                  }
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer (Profile / Level Info) */}
        <div className="flex flex-col gap-4 border-t border-border/20 pt-4">
          <div className="flex items-center gap-3 px-2">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="h-10 w-10 rounded-xl object-cover ring-2 ring-primary/25 shadow-md"
              />
            ) : (
              <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                {profile.name[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <div className="flex flex-col overflow-hidden">
              <span className="font-bold text-sm truncate">{profile.name}</span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Crown className="h-3 w-3 text-amber-500 shrink-0" />
                Level {level}
              </span>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="flex flex-col gap-1 px-2">
            <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
              <span>{xp} XP</span>
              <span>{xpNeeded} XP</span>
            </div>
            <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-primary to-violet-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Theme Control */}
          <button
            onClick={toggleTheme}
            className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground border border-border/20 transition-all active:scale-[0.98] mt-2"
          >
            <span className="flex items-center gap-2">
              {theme === 'dark' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted/50 border border-border/20 uppercase tracking-widest text-[8px]">
              Toggle
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 bg-card/60 backdrop-blur-md border-b border-border/40 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <Flame className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="font-extrabold text-lg tracking-tight">Momentum</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-secondary hover:bg-secondary/80 border border-border/20 text-muted-foreground hover:text-foreground transition-all"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Moon className="h-4.5 w-4.5" /> : <Sun className="h-4.5 w-4.5" />}
          </button>
          
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="h-8 w-8 rounded-lg object-cover ring-2 ring-primary/20"
            />
          ) : (
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
              {profile.name[0]?.toUpperCase() || 'U'}
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 max-w-full pb-20 md:pb-0 overflow-x-hidden">
        <div className="flex-1 p-6 md:p-10 max-w-7xl w-full mx-auto animate-in fade-in duration-500">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card/80 backdrop-blur-lg border-t border-border/40 flex items-center justify-around py-3 px-4 z-40 shadow-xl" aria-label="Mobile Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all",
                  isActive ? "text-primary scale-105" : "text-muted-foreground hover:text-foreground"
                )
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Toast Notification Mount */}
      <ToastContainer />
    </div>
  );
}
