'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { GlassCard } from '../ui/glass-card';
import { Button } from '../ui/button';

export function TimelineSidebar({ years }: { years: number[] }) {
    const pathname = usePathname();
    const currentYear = new Date().getFullYear();

    return (
        <aside className="w-64 shrink-0 hidden lg:flex flex-col gap-8 sticky top-24 h-[calc(100vh-6rem)]">
            <div className="flex flex-col gap-2">
                <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 px-4 mb-2">Timeline</h3>
                <div className="flex flex-col">
                    {years.map((year) => {
                        const isActive = pathname.includes(`/events/${year}`);
                        return (
                            <Link
                                key={year}
                                href={`/events/${year}`}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 transition-all group border-l-2",
                                    isActive
                                        ? "bg-primary/10 border-primary text-white rounded-r-xl"
                                        : "border-transparent text-white/50 hover:text-white hover:bg-white/5"
                                )}
                            >
                                <span className="font-bold">{year} Event</span>
                                {year === currentYear && (
                                    <span className="text-[10px] bg-accent/20 text-accent px-1.5 py-0.5 rounded ml-auto">NEW</span>
                                )}
                            </Link>
                        );
                    })}
                </div>
            </div>

            <GlassCard className="mt-auto border-primary/20">
                <div className="size-10 bg-accent/20 flex items-center justify-center rounded-lg mb-4 text-accent">
                    ?
                </div>
                <h4 className="font-bold text-sm mb-1">Need help?</h4>
                <p className="text-xs text-white/50 mb-4">Contact the organizing committee.</p>
                <Button variant="glass" size="sm" className="w-full text-xs">Support Desk</Button>
            </GlassCard>
        </aside>
    );
}
