import * as React from 'react';
import { cn } from '@/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'high' | 'medium' | 'low' | 'info';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "border-transparent bg-primary text-primary-foreground": variant === 'default',
          "border-transparent bg-secondary text-secondary-foreground": variant === 'secondary',
          "border-transparent bg-destructive text-destructive-foreground": variant === 'destructive',
          "border-foreground text-foreground": variant === 'outline',
          
          // Custom priority colors
          "border-transparent bg-red-500/10 text-red-500 border border-red-500/20 dark:bg-red-500/20": variant === 'high',
          "border-transparent bg-amber-500/10 text-amber-500 border border-amber-500/20 dark:bg-amber-500/20": variant === 'medium',
          "border-transparent bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 dark:bg-emerald-500/20": variant === 'low',
          "border-transparent bg-blue-500/10 text-blue-500 border border-blue-500/20 dark:bg-blue-500/20": variant === 'info',
        },
        className
      )}
      {...props}
    />
  );
}
