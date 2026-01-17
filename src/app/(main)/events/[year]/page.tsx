import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import { HeroBanner } from '@/components/events/hero-banner';
import { EventCountdown } from '@/components/events/countdown';
import { BentoGrid, BentoGridItem } from '@/components/ui/bento-grid';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default async function EventPage({ params }: { params: Promise<{ year: string }> }) {
    const { year: yearParam } = await params;
    const year = parseInt(yearParam);
    if (isNaN(year)) notFound();

    const event = await prisma.event.findUnique({
        where: { year },
        include: {
            contests: true,
        },
    });

    if (!event) notFound();

    // Sort contests logic if needed
    const luckyDraw = event.contests.find((c: any) => c.typeName === 'LUCKY_DRAW');
    const voting = event.contests.find((c: any) => c.typeName === 'FAVORITE_EMPLOYEE');

    return (
        <div className="flex flex-col gap-8 pb-20">
            <HeroBanner event={event} />

            {event.eventDate && (
                <EventCountdown targetDate={event.eventDate} />
            )}

            {/* Bento Grid Contests */}
            <h3 className="text-2xl font-bold mt-8">Active Contests</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Lucky Draw Card */}
                <GlassCard className="h-full border-t-4 border-t-accent flex flex-col">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-2xl font-bold mb-2">{luckyDraw?.title || 'Lucky Draw'}</h3>
                            <p className="text-white/50 text-sm">Enter for a chance to win exclusive prizes.</p>
                        </div>
                        <div className="text-4xl">🎁</div>
                    </div>
                    <div className="mt-auto">
                        <Link href={`/contests/lucky-draw?eventId=${event.id}`}>
                            <Button variant="accent" className="w-full">
                                {luckyDraw?.isOpen ? 'Enter Now' : 'Closed'}
                            </Button>
                        </Link>
                    </div>
                </GlassCard>

                {/* Voting Card */}
                <GlassCard className="h-full border-t-4 border-t-primary flex flex-col">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-2xl font-bold mb-2">{voting?.title || 'Voting'}</h3>
                            <p className="text-white/50 text-sm">Vote for your favorite colleagues.</p>
                        </div>
                        <div className="text-4xl">❤️</div>
                    </div>
                    <div className="mt-auto">
                        <Link href={`/contests/voting?eventId=${event.id}`}>
                            <Button variant="primary" className="w-full">
                                {voting?.isOpen ? 'Vote Now' : 'Closed'}
                            </Button>
                        </Link>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
}
