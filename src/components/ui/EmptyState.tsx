import * as React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/utils/cn';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-2xl border border-dashed border-border/65 bg-card/10 backdrop-blur-sm",
        className
      )}
    >
      <div className="h-12 w-12 rounded-2xl bg-secondary text-muted-foreground flex items-center justify-center shadow-inner mb-4">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm">{description}</p>
      
      {actionLabel && onAction && (
        <Button onClick={onAction} size="sm" className="mt-4 shadow-sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
