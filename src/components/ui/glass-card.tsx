import { cn } from '@/lib/utils';
import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'dark' | 'light';
    isInteractive?: boolean;
}

export function GlassCard({
    className,
    variant = 'dark',
    isInteractive = false,
    children,
    ...props
}: GlassCardProps) {
    return (
        <div
            className={cn(
                "rounded-2xl p-6 transition-all duration-300",
                variant === 'dark' ? "glass-panel" : "glass-panel-light",
                isInteractive && "hover:scale-[1.01] hover:shadow-lg cursor-pointer",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}
