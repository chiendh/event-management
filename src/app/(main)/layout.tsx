import { prisma } from '@/lib/db';
import { TimelineSidebar } from '@/components/events/timeline-sidebar';
import React from 'react';

export default async function MainLayout({ children }: { children: React.ReactNode }) {
    // Fetch available years for sidebar
    const events = await prisma.event.findMany({
        select: { year: true },
        orderBy: { year: 'desc' }
    });

    const years = events.map((e: any) => e.year);

    return (
        <div className="min-h-screen">
            {/* Header can be here or in root layout */}
            <div className="max-w-[1440px] mx-auto px-6 py-8 flex gap-8">
                <TimelineSidebar years={years} />
                <main className="flex-1 flex flex-col min-w-0">
                    {children}
                </main>
            </div>
        </div>
    );
}
