import { prisma } from '@/lib/db';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default async function LuckyDrawPage({ searchParams }: { searchParams: { eventId?: string } }) {
    const eventId = searchParams.eventId;

    const activeEvent = !eventId
        ? await prisma.event.findFirst({ where: { status: 'ACTIVE' } })
        : await prisma.event.findUnique({ where: { id: eventId } });

    if (!activeEvent) return <div className="p-8">No event found.</div>;

    const contest = await prisma.contestType.findFirst({
        where: { eventId: activeEvent.id, typeName: 'LUCKY_DRAW' }
    });

    if (!contest) return <div className="p-8">Lucky Draw not active.</div>;

    // Mock checking user ticket (Assuming user ID 'user1' for demo or fetch from session)
    // In real app: const session = await getServerSession(authOptions);
    // const ticket = await prisma.submissionLucky.findFirst({ where: { userId: session.user.id, contestId: contest.id } });

    const ticket = { luckyNumber: 1234 }; // Mock

    return (
        <div className="flex flex-col gap-8 items-center justify-center min-h-[60vh] text-center w-full">
            <Link href={`/events/${activeEvent.year}`} className="text-sm text-white/50 hover:text-primary mb-2 self-start">← Back to Event</Link>

            <div className="animate-pulse mb-4 text-6xl">🎰</div>

            <h1 className="text-4xl md:text-6xl font-black font-display text-gradient-gold mb-4">
                {contest.title}
            </h1>

            <p className="text-xl text-white/80 max-w-2xl mb-8">
                Stay tuned! The lucky draw will happen live on stage.
                Check your ticket number below.
            </p>

            <GlassCard className="p-12 border-accent/50 shadow-glow-gold relative overflow-hidden group">
                <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity" />

                <h3 className="text-lg uppercase tracking-widest text-white/50 mb-4">Your Lucky Number</h3>

                <div className="text-7xl md:text-9xl font-black text-white font-mono tracking-wider tabular-nums">
                    {ticket ? String(ticket.luckyNumber).padStart(4, '0') : '----'}
                </div>

                {!ticket && (
                    <Button className="mt-8" variant="accent" size="lg">Get Ticket</Button>
                )}
            </GlassCard>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 w-full max-w-4xl">
                <GlassCard className="bg-gradient-to-br from-yellow-600/20 to-transparent border-yellow-500/30">
                    <div className="text-3xl mb-2">🥇</div>
                    <h4 className="font-bold text-yellow-500">Gold Prize</h4>
                    <p className="text-sm">MacBook Pro M4</p>
                </GlassCard>
                <GlassCard className="bg-gradient-to-br from-slate-400/20 to-transparent border-slate-400/30">
                    <div className="text-3xl mb-2">🥈</div>
                    <h4 className="font-bold text-slate-300">Silver Prize</h4>
                    <p className="text-sm">iPhone 16</p>
                </GlassCard>
                <GlassCard className="bg-gradient-to-br from-orange-700/20 to-transparent border-orange-700/30">
                    <div className="text-3xl mb-2">🥉</div>
                    <h4 className="font-bold text-orange-500">Bronze Prize</h4>
                    <p className="text-sm">iPad Air</p>
                </GlassCard>
            </div>
        </div>
    )
}
